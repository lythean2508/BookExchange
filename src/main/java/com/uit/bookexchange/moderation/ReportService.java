package com.uit.bookexchange.moderation;

import static com.uit.bookexchange.api.SqlSupport.*;
import static com.uit.bookexchange.moderation.ReportController.*;

import java.util.ArrayList;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.api.WriteTransactions;

@Service
public class ReportService {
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

    public ReportService(JdbcTemplate db, WriteTransactions transactions) {
        this.db = db;
        this.transactions = transactions;
    }

    public Map<String,Object> create(long reporter, Create report) {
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
            return detail(reportId, true);
        });
    }
}
