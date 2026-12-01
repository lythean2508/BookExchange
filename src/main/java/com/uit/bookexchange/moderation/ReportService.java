package com.uit.bookexchange.moderation;

import static com.uit.bookexchange.api.SqlSupport.*;
import static com.uit.bookexchange.moderation.ReportController.*;

import java.util.ArrayList;
import java.util.Map;
import java.util.List;
import java.util.HashMap;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.api.WriteTransactions;
import com.uit.bookexchange.item.ImageStorage;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ReportService {
    @org.springframework.beans.factory.annotation.Autowired private com.uit.bookexchange.admin.AdminAuditService audit;
    @org.springframework.beans.factory.annotation.Autowired private com.uit.bookexchange.notification.NotificationService notifications;

    private static final String FIELDS = """
        SELECT r.report_id AS "reportId", r.target_type AS "targetType", r.target_id AS "targetId",
            r.reason, r.description, r.status, r.created_at AS "createdAt", r.updated_at AS "updatedAt"
        """;
    private static final String ADMIN_FIELDS = """
        , r.reporter_id AS "reporterId", r.resolved_by AS "resolvedBy", r.admin_note AS "adminNote",
        CASE WHEN r.target_type='ITEM' THEN i.title ELSE u.full_name END AS "targetLabel"
        """;
    private static final String ADMIN_JOINS = """
        LEFT JOIN ITEMS i ON r.target_type='ITEM' AND i.item_id=r.target_id
        LEFT JOIN USERS u ON r.target_type='USER' AND u.user_id=r.target_id
        """;

    private final JdbcTemplate db;
    private final WriteTransactions transactions;
    private final ImageStorage images;

    public ReportService(JdbcTemplate db, WriteTransactions transactions, ImageStorage images) {
        this.db = db;
        this.transactions = transactions;
        this.images = images;
    }

    public Map<String,Object> create(long reporter, Create report) {
        return create(reporter, report, List.of());
    }

    public Map<String,Object> create(long reporter, Create report, List<MultipartFile> files) {
        if (files == null) files = List.of();
        if (files.size() > 6) throw ApiException.bad("Mỗi báo cáo được đính kèm tối đa 6 ảnh bằng chứng.");
        // Validate and compress all files before any write. The DB transaction stores both
        // report and evidence atomically; retries cannot leave files orphaned on disk.
        var encoded = files.stream().map(images::compress).toList();
        return transactions.run(() -> {
            validateTarget(reporter, report.targetType(), report.targetId());
            // The target row lock serializes concurrent submissions for the same target.
            if (db.queryForObject("""
                SELECT COUNT(*) FROM REPORTS WHERE target_type=? AND target_id=? AND reporter_id=?
                    AND status IN ('OPEN','IN_REVIEW')
                """, Long.class, report.targetType().name(), report.targetId(), reporter) > 0)
                throw new ApiException(HttpStatus.CONFLICT, "Bạn đã có báo cáo đang xử lý cho đối tượng này.");
            long reportId = insert(db, "report_id", """
                INSERT INTO REPORTS(reporter_id, target_type, target_id, reason, description) VALUES(?,?,?,?,?)
                """, reporter, report.targetType().name(), report.targetId(), report.reason().name(), report.description().strip());
            for (int position=0; position<encoded.size(); position++) {
                db.update("INSERT INTO REPORT_IMAGES(report_id,image_position,image_data) VALUES(?,?,?)",
                    reportId, position+1, encoded.get(position));
            }
            return detail(reportId, false);
        });
    }

    private void validateTarget(long reporter, TargetType type, long targetId) {
        if (type == TargetType.USER) {
            if (reporter == targetId) throw ApiException.bad("Không thể báo cáo chính mình.");
            if (db.queryForList("""
                SELECT user_id FROM USERS WHERE user_id=? AND status='ACTIVE' FOR UPDATE
                """, Long.class, targetId).isEmpty())
                throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng.");
            return;
        }

        var items = db.queryForList("SELECT user_id,status FROM ITEMS WHERE item_id=? FOR UPDATE", targetId);
        if (items.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy bài đăng.");
        var item = items.getFirst();
        if (id(item, "user_id") == reporter) throw ApiException.bad("Không thể báo cáo bài của chính mình.");
        if ("AVAILABLE".equals(item.get("status"))) return;

        long participant = db.queryForObject("""
            SELECT COUNT(*) FROM EXCHANGE_REQUESTS WHERE (target_item_id=? OR offered_item_id=?)
                AND (sender_id=? OR receiver_id=?)
                AND status IN ('ACCEPTED','SENDER_CONFIRMED','RECEIVER_CONFIRMED','COMPLETED')
            """, Long.class, targetId, targetId, reporter, reporter);
        if (participant == 0) throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy bài đăng.");
    }

    private Map<String,Object> detail(long reportId, boolean admin) {
        var rows = db.queryForList(FIELDS + (admin ? ADMIN_FIELDS : "") + " FROM REPORTS r "
            + (admin ? ADMIN_JOINS : "") + " WHERE r.report_id=?", reportId);
        if (rows.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo.");
        attachImages(rows);
        return rows.getFirst();
    }

    private void attachImages(List<Map<String,Object>> reports) {
        if (reports.isEmpty()) return;
        var grouped = new HashMap<Long,List<Map<String,Object>>>();
        var ids = reports.stream().map(row -> row.get("reportId")).toArray();
        String placeholders = String.join(",", java.util.Collections.nCopies(ids.length, "?"));
        var attachments = db.queryForList("""
            SELECT image_id AS "imageId", report_id AS "reportId", image_position AS "position",
                OCTET_LENGTH(image_data) AS "sizeBytes" FROM REPORT_IMAGES WHERE report_id IN (
            """ + placeholders + ") ORDER BY report_id,image_position", ids);
        for (var attachment : attachments) {
            long reportId = ((Number)attachment.remove("reportId")).longValue();
            attachment.put("url", "/api/v1/reports/" + reportId + "/images/" + attachment.get("imageId"));
            attachment.put("contentType", "image/jpeg");
            grouped.computeIfAbsent(reportId, ignored -> new ArrayList<>()).add(attachment);
        }
        for (var report : reports)
            report.put("images", grouped.getOrDefault(((Number)report.get("reportId")).longValue(), List.of()));
    }

    @Transactional(readOnly = true)
    public byte[] evidence(long reportId, long imageId, long viewer, boolean admin) {
        var rows = db.query("""
            SELECT ri.image_data FROM REPORT_IMAGES ri JOIN REPORTS r ON r.report_id=ri.report_id
            WHERE ri.report_id=? AND ri.image_id=?
            """ + (admin ? "" : " AND r.reporter_id=?"),
            (rs, row) -> rs.getBytes("image_data"),
            admin ? new Object[]{reportId,imageId} : new Object[]{reportId,imageId,viewer});
        if (rows.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh bằng chứng.");
        return rows.getFirst();
    }

    @Transactional(readOnly = true)
    public Map<String,Object> list(Long reporter, Status status, TargetType targetType, int pageNumber, int size) {
        page(pageNumber, size);
        var filters = new ArrayList<String>();
        var arguments = new ArrayList<Object>();
        if (reporter != null) { filters.add("r.reporter_id=?"); arguments.add(reporter); }
        if (status != null) { filters.add("r.status=?"); arguments.add(status.name()); }
        if (targetType != null) { filters.add("r.target_type=?"); arguments.add(targetType.name()); }
        String where = filters.isEmpty() ? "" : " WHERE " + String.join(" AND ", filters);
        long total = db.queryForObject("SELECT COUNT(*) FROM REPORTS r" + where, Long.class, arguments.toArray());
        boolean admin = reporter == null;
        arguments.add(size);
        arguments.add((long)pageNumber * size);
        var rows = db.queryForList(FIELDS + (admin ? ADMIN_FIELDS : "") + " FROM REPORTS r "
            + (admin ? ADMIN_JOINS : "") + where + " ORDER BY r.created_at DESC,r.report_id DESC LIMIT ? OFFSET ?",
            arguments.toArray());
        attachImages(rows);
        return Map.of("content", rows, "page", pageNumber, "size", size,
            "totalElements", total, "totalPages", (total+size-1)/size);
    }

    public Map<String,Object> moderate(long reportId, long admin, Moderate body) {
        String note = body.adminNote() == null || body.adminNote().isBlank() ? null : body.adminNote().strip();
        if (body.status() != Decision.IN_REVIEW && note == null)
            throw ApiException.bad("Cần ghi chú khi kết thúc báo cáo.");
        return transactions.run(() -> {
            var statuses = db.queryForList("SELECT status FROM REPORTS WHERE report_id=? FOR UPDATE", String.class, reportId);
            if (statuses.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy báo cáo.");
            String current = statuses.getFirst();
            if ("RESOLVED".equals(current) || "DISMISSED".equals(current))
                throw new ApiException(HttpStatus.CONFLICT, "Báo cáo đã được kết thúc.");
            db.update("UPDATE REPORTS SET status=?,resolved_by=?,admin_note=? WHERE report_id=?",
                body.status().name(), admin, note, reportId);
            audit.record(admin,"REPORT_"+body.status().name(),"REPORT",reportId,note==null?"Tiếp nhận báo cáo.":note);
            long reporter=db.queryForObject("SELECT reporter_id FROM REPORTS WHERE report_id=?",Long.class,reportId);
            notifications.send(reporter,"Báo cáo đã được cập nhật","Báo cáo #"+reportId+" chuyển sang trạng thái "+body.status().name()+".","REPORT",reportId);
            return detail(reportId, true);
        });
    }
}
