package com.uit.bookexchange.item;

import java.math.BigDecimal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.*;
import org.springframework.web.multipart.MultipartFile;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.api.DatabaseDialect;
import static com.uit.bookexchange.api.SqlSupport.insert;

@Service
public class ItemService {
    private com.uit.bookexchange.admin.AdminAuditService audit;
    private com.uit.bookexchange.notification.NotificationService notifications;
    @org.springframework.beans.factory.annotation.Autowired
    public void setBackendServices(com.uit.bookexchange.admin.AdminAuditService audit,
        com.uit.bookexchange.notification.NotificationService notifications) {this.audit=audit;this.notifications=notifications;}

    // Public display metadata is joined in the page query; never include private email/student code.
    private static final String DISPLAY_COLUMNS = """
        i.*,u.full_name AS owner_name,u.trust_score AS owner_score,u.avatar AS owner_avatar,u.status AS owner_status,
        c.campus_name AS campus_name,c.university_id AS university_id,
        v.university_name AS university_name,cat.category_name AS category_name,
        s.subject_code AS subject_code,s.subject_name AS subject_name
        """;
    private static final String DISPLAY_FROM = """
        FROM ITEMS i JOIN CAMPUSES c ON c.campus_id=i.campus_id
        JOIN USERS u ON u.user_id=i.user_id JOIN UNIVERSITIES v ON v.university_id=c.university_id
        JOIN CATEGORIES cat ON cat.category_id=i.category_id
        LEFT JOIN SUBJECTS s ON s.subject_id=i.subject_id
        """;
    private final JdbcTemplate db;
    private final ImageStorage storage;
    private final DatabaseDialect dialect;
    private final com.uit.bookexchange.exchange.TradeGuard tradeGuard;
    public ItemService(JdbcTemplate db, ImageStorage storage,com.uit.bookexchange.exchange.TradeGuard tradeGuard,DatabaseDialect dialect) {
        this.db=db;this.storage=storage;this.tradeGuard=tradeGuard;this.dialect=dialect;
    }
    private static ApiException missing() { return new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy bài đăng hoặc ảnh."); }
    private static ApiException forbidden() { return new ApiException(HttpStatus.FORBIDDEN,"Bạn không sở hữu bài đăng này."); }
    private Map<String,Object> row(long id,boolean lock) {
        var rows=db.queryForList("SELECT * FROM ITEMS WHERE item_id=?"+(lock?" FOR UPDATE":""),id);
        if (rows.isEmpty()) throw missing(); return rows.getFirst();
    }
    private long number(Map<String,Object> r,String key) { return ((Number)r.get(key)).longValue(); }
    private Map<String,Object> owned(long id,long user) {
        var r=row(id,true);
        if (number(r,"user_id")!=user) throw forbidden();
        if (Set.of("RESERVED","COMPLETED").contains(r.get("status")))
            throw new ApiException(HttpStatus.CONFLICT,"Không sửa bài đang giao dịch hoặc đã hoàn tất.");
        tradeGuard.cancelPending(id);
        return r;
    }
    private void validate(ItemRequest r,long user) {
        r.validatePrice();
        if (db.queryForObject("SELECT COUNT(*) FROM CATEGORIES WHERE category_id=?",Long.class,r.categoryId())!=1)
            throw ApiException.bad("Danh mục không tồn tại.");
        var schools=db.queryForList("SELECT c.university_id FROM CAMPUSES c JOIN USERS u ON u.university_id=c.university_id WHERE c.campus_id=? AND u.user_id=?",Long.class,r.campusId(),user);
        if (schools.isEmpty()) throw ApiException.bad("Cơ sở không thuộc trường của bạn.");
        if (r.subjectId()!=null && db.queryForObject("SELECT COUNT(*) FROM SUBJECTS WHERE subject_id=? AND university_id=?",Long.class,r.subjectId(),schools.getFirst())!=1)
            throw ApiException.bad("Môn học không thuộc trường của cơ sở đã chọn.");
    }
    @Transactional
    public Map<String,Object> create(long user,ItemRequest r) {
        validate(r,user);
        long key=insert(db,"item_id","""
            INSERT INTO ITEMS(user_id,category_id,subject_id,campus_id,title,description,trade_type,price,desired_exchange,item_condition,condition_note)
            VALUES(?,?,?,?,?,?,?,?,?,?,?)
            """,user,r.categoryId(),r.subjectId(),r.campusId(),r.title().trim(),r.description().trim(),
            r.tradeType().name(),r.price(),r.desiredExchange(),r.itemCondition(),r.conditionNote());
        return detail(key,user,false);
    }
    @Transactional
    public Map<String,Object> update(long id,long user,ItemRequest r) {
        owned(id,user); validate(r,user);
        db.update("UPDATE ITEMS SET category_id=?,subject_id=?,campus_id=?,title=?,description=?,trade_type=?,price=?,desired_exchange=?,item_condition=?,condition_note=?,status='PENDING',approved_by=NULL,rejection_reason=NULL WHERE item_id=?",
            r.categoryId(),r.subjectId(),r.campusId(),r.title().trim(),r.description().trim(),r.tradeType().name(),r.price(),r.desiredExchange(),r.itemCondition(),r.conditionNote(),id);
        return detail(id,user,false);
    }
    @Transactional
    public void hide(long id,long user) {
        owned(id,user); db.update("UPDATE ITEMS SET status='HIDDEN' WHERE item_id=?",id);
    }
    private void pending(long id) {
        db.update("UPDATE ITEMS SET status='PENDING',approved_by=NULL,rejection_reason=NULL WHERE item_id=?",id);
    }
    public Map<String,Object> detail(long id,Long user,boolean admin) {
        var rows=db.queryForList("SELECT "+DISPLAY_COLUMNS+DISPLAY_FROM+" WHERE i.item_id=?",id);
        if(rows.isEmpty())throw missing();
        var r=rows.getFirst();
        boolean publicItem="AVAILABLE".equals(r.get("status"))&&"ACTIVE".equals(r.get("owner_status"));
        if(!publicItem&&!admin&&(user==null||number(r,"user_id")!=user)) {
            long participant=user==null?0:db.queryForObject("SELECT COUNT(*) FROM EXCHANGE_REQUESTS WHERE (target_item_id=? OR offered_item_id=?) AND (sender_id=? OR receiver_id=?) AND status IN ('ACCEPTED','SENDER_CONFIRMED','RECEIVER_CONFIRMED','COMPLETED')",Long.class,id,id,user,user);
            if(participant==0)throw missing();
        }
        return itemResponse(r,images(id),user,admin);
    }
    private Map<String,Object> itemResponse(Map<String,Object> r,List<Map<String,Object>> itemImages,Long user,boolean admin) {
        var result=new LinkedHashMap<String,Object>();
        String[][] columns={{"itemId","item_id"},{"userId","user_id"},{"categoryId","category_id"},{"subjectId","subject_id"},{"campusId","campus_id"},{"title","title"},{"description","description"},{"tradeType","trade_type"},{"price","price"},{"desiredExchange","desired_exchange"},{"itemCondition","item_condition"},{"conditionNote","condition_note"},{"status","status"},{"createdAt","created_at"},{"updatedAt","updated_at"}};
        for(var pair:columns) result.put(pair[0],r.get(pair[1]));
        for(String key:List.of("campusName","universityId","universityName","categoryName","subjectCode","subjectName")) {
            String column=key.replaceAll("([a-z])([A-Z])","$1_$2").toLowerCase(Locale.ROOT);
            result.put(key,r.get(column));
        }
        var owner=new LinkedHashMap<String,Object>();
        owner.put("userId",r.get("user_id"));owner.put("fullName",r.get("owner_name"));
        owner.put("trustScore",r.get("owner_score"));owner.put("avatar",r.get("owner_avatar"));
        result.put("owner",owner);
        if(admin || (user!=null && number(r,"user_id")==user)) result.put("rejectionReason",r.get("rejection_reason"));
        result.put("images",itemImages); return result;
    }
    public List<Map<String,Object>> images(long id) {
        return imageGroups(List.of(id)).getOrDefault(id,List.of());
    }
    private Map<Long,List<Map<String,Object>>> imageGroups(List<Long> ids) {
        Map<Long,List<Map<String,Object>>> groups = new HashMap<>();
        if (ids.isEmpty()) return groups;
        String placeholders = String.join(",",Collections.nCopies(ids.size(),"?"));
        String sql = "SELECT item_id,image_id,is_thumbnail,image_position FROM ITEM_IMAGES WHERE item_id IN ("
            + placeholders + ") ORDER BY item_id,image_position";
        db.query(sql, (org.springframework.jdbc.core.RowCallbackHandler) row -> {
            long item = row.getLong("item_id");
            long image = row.getLong("image_id");
            groups.computeIfAbsent(item,key -> new ArrayList<>()).add(Map.of(
                "imageId", image, "isThumbnail", row.getBoolean("is_thumbnail"),
                "position", row.getInt("image_position"),
                "url", "/api/v1/items/" + item + "/images/" + image + "/content"));
        }, ids.toArray());
        return groups;
    }
    private List<Map<String,Object>> pageContent(List<Map<String,Object>> rows,Long user,boolean admin) {
        var images = imageGroups(rows.stream().map(r -> number(r,"item_id")).toList());
        return rows.stream().map(r -> itemResponse(r,
            images.getOrDefault(number(r,"item_id"),List.of()),user,admin)).toList();
    }
    @Transactional(readOnly=true)
    public Map<String,Object> search(String q,Long category,Long subject,Long university,Long campus,
        ItemRequest.TradeType type,BigDecimal min,BigDecimal max,Integer condition,int page,int size,String sort,Long owner,String status) {
        return search(q,category,subject,university,campus,type,min,max,condition,page,size,sort,owner,status,null,null);
    }
    @Transactional(readOnly=true)
    public Map<String,Object> search(String q,Long category,Long subject,Long university,Long campus,
        ItemRequest.TradeType type,BigDecimal min,BigDecimal max,Integer condition,int page,int size,String sort,
        Long owner,String status,Long author,String subjectCode) {
        if(page<0 || page>100000 || size<1 || size>50) throw ApiException.bad("page từ 0–100000; size từ 1–50.");
        q=com.uit.bookexchange.api.InputText.clean(q);
        if(q!=null && q.length()>200) throw ApiException.bad("Từ khóa tối đa 200 ký tự.");
        if((min!=null && min.signum()<0)||(max!=null && max.signum()<0)||(min!=null && max!=null && min.compareTo(max)>0)) throw ApiException.bad("Khoảng giá không hợp lệ.");
        if(condition!=null && (condition<0||condition>100)) throw ApiException.bad("Độ mới từ 0 đến 100.");
        if(author!=null && author<=0) throw ApiException.bad("Mã tác giả phải lớn hơn 0.");
        subjectCode=com.uit.bookexchange.api.InputText.clean(subjectCode);
        if(subjectCode!=null && subjectCode.length()>50) throw ApiException.bad("Mã môn tối đa 50 ký tự.");
        String order=switch(sort) { case "newest" -> "i.created_at DESC,i.item_id DESC"; case "priceAsc" -> "i.price IS NULL,i.price ASC,i.item_id DESC"; case "priceDesc" -> "i.price IS NULL,i.price DESC,i.item_id DESC"; default -> throw ApiException.bad("sort: newest, priceAsc, priceDesc."); };
        var args=new ArrayList<Object>();
        StringBuilder where=new StringBuilder(DISPLAY_FROM+" WHERE 1=1");
        if(owner==null) where.append(" AND i.status='AVAILABLE' AND u.status='ACTIVE'");
        else {
            where.append(" AND i.user_id=?"); args.add(owner);
            if(status!=null) {
                if(!Set.of("PENDING","AVAILABLE","RESERVED","COMPLETED","REJECTED","HIDDEN").contains(status)) throw ApiException.bad("Trạng thái không hợp lệ.");
                where.append(" AND i.status=?");args.add(status);
            }
        }
        if(q!=null && !q.isBlank()) { where.append(" AND ").append(dialect.itemSearchCondition());args.add(q.trim()); }
        Object[][] filters={{"i.category_id",category},{"i.subject_id",subject},{"c.university_id",university},{"i.campus_id",campus},{"i.trade_type",type==null?null:type.name()}};
        for(var f:filters) if(f[1]!=null) { where.append(" AND ").append(f[0]).append("=?");args.add(f[1]); }
        // Public author filtering must keep status=AVAILABLE; never reuse the private owner branch.
        if(author!=null) {where.append(" AND i.user_id=?");args.add(author);}
        if(subjectCode!=null && !subjectCode.isBlank()) {where.append(" AND UPPER(s.subject_code)=?");args.add(subjectCode.trim().toUpperCase(Locale.ROOT));}
        if(min!=null) {where.append(" AND i.price>=?");args.add(min);}
        if(max!=null) {where.append(" AND i.price<=?");args.add(max);}
        if(condition!=null) {where.append(" AND i.item_condition>=?");args.add(condition);}
        long count=db.queryForObject("SELECT COUNT(*)"+where,Long.class,args.toArray());
        args.add(size);args.add((long)page*size);
        var rows=db.queryForList("SELECT "+DISPLAY_COLUMNS+where+" ORDER BY "+order+" LIMIT ? OFFSET ?",args.toArray());
        var content=pageContent(rows,owner,false);
        return Map.of("content",content,"page",page,"size",size,"totalElements",count,"totalPages",(count+size-1)/size);
    }
    @Transactional
    public List<Map<String,Object>> upload(long id,long user,List<MultipartFile> files) {
        owned(id,user);
        var occupied=db.queryForList("SELECT image_position FROM ITEM_IMAGES WHERE item_id=?",Integer.class,id);
        if(files==null || files.isEmpty() || occupied.size()+files.size()>6) throw ApiException.bad("Mỗi bài tối đa 6 ảnh; chọn ít nhất một ảnh.");
        var encoded=files.stream().map(storage::compress).toList();
        boolean cover=db.queryForObject("SELECT COUNT(*) FROM ITEM_IMAGES WHERE item_id=? AND is_thumbnail=TRUE",Long.class,id)>0;
        for(byte[] bytes:encoded) {
            int position=1; while(occupied.contains(position))position++;
            String name=UUID.randomUUID()+".jpg";
            long imageId=com.uit.bookexchange.api.SqlSupport.insert(db,"image_id",
                "INSERT INTO ITEM_IMAGES(item_id,image_url,is_thumbnail,image_position) VALUES(?,?,?,?)",id,name,!cover,position);
            db.update("INSERT INTO ITEM_IMAGE_CONTENTS(image_id,image_data) VALUES(?,?)",imageId,bytes);
            occupied.add(position);cover=true;
        }
        pending(id);return images(id);
    }
    @Transactional
    public void deleteImage(long id,long image,long user) {
        owned(id,user);
        var rows=db.queryForList("SELECT image_url FROM ITEM_IMAGES WHERE item_id=? AND image_id=?",String.class,id,image);
        if(rows.isEmpty())throw missing();
        db.update("DELETE FROM ITEM_IMAGES WHERE item_id=? AND image_id=?",id,image);
        if(db.queryForObject("SELECT COUNT(*) FROM ITEM_IMAGES WHERE item_id=? AND is_thumbnail=TRUE",Long.class,id)==0) {
            var ids=db.queryForList("SELECT image_id FROM ITEM_IMAGES WHERE item_id=? ORDER BY image_position LIMIT 1",Long.class,id);
            if(!ids.isEmpty())db.update("UPDATE ITEM_IMAGES SET is_thumbnail=TRUE WHERE image_id=?",ids.getFirst());
        }
        pending(id);
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCommit() { storage.delete(rows.getFirst()); }
        });
    }
    @Transactional
    public void thumbnail(long id,long image,long user) {
        owned(id,user);
        if(db.queryForObject("SELECT COUNT(*) FROM ITEM_IMAGES WHERE item_id=? AND image_id=?",Long.class,id,image)!=1)throw missing();
        db.update("UPDATE ITEM_IMAGES SET is_thumbnail=FALSE WHERE item_id=?",id);
        db.update("UPDATE ITEM_IMAGES SET is_thumbnail=TRUE WHERE item_id=? AND image_id=?",id,image);pending(id);
    }
    public byte[] content(long id,long image,Long user,boolean admin) {
        detail(id,user,admin);
        var rows=db.queryForList("SELECT image_url FROM ITEM_IMAGES WHERE item_id=? AND image_id=?",String.class,id,image);
        if(rows.isEmpty()) throw missing();
        var stored=db.queryForList("SELECT image_data FROM ITEM_IMAGE_CONTENTS WHERE image_id=?",image);
        if(!stored.isEmpty())return (byte[])stored.getFirst().get("image_data");
        var path=storage.resolve(rows.getFirst());
        try {
            if(!java.nio.file.Files.isRegularFile(path)||java.nio.file.Files.size(path)>5*1024*1024)throw missing();
            return java.nio.file.Files.readAllBytes(path);
        } catch(java.io.IOException e){throw missing();}
    }
    @Transactional
    public Map<String,Object> moderate(long id,long admin,boolean approve,String reason) {
        var r=row(id,true);
        if(!"PENDING".equals(r.get("status")))throw new ApiException(HttpStatus.CONFLICT,"Chỉ duyệt bài đang PENDING.");
        if(!approve && (reason==null||reason.isBlank()))throw ApiException.bad("Cần lý do từ chối.");
        db.update("UPDATE ITEMS SET status=?,approved_by=?,rejection_reason=? WHERE item_id=?",approve?"AVAILABLE":"REJECTED",admin,approve?null:reason.trim(),id);
        if(audit!=null)audit.record(admin,approve?"ITEM_APPROVED":"ITEM_REJECTED","ITEM",id,approve?"Duyệt bài đăng.":reason.trim());
        if(notifications!=null)notifications.send(((Number)r.get("user_id")).longValue(),approve?"Bài đăng đã được duyệt":"Bài đăng cần chỉnh sửa",
            approve?"Bài đăng #"+id+" đã được hiển thị.":"Bài đăng #"+id+" bị từ chối: "+reason.trim(),"ITEM",id);
        return detail(id,admin,true);
    }
    @Transactional(readOnly=true)
    public Object moderationQueue(long admin,int page,int size) {
        if(page<0||page>100000||size<1||size>50) throw ApiException.bad("Phân trang không hợp lệ.");
        long count=db.queryForObject("SELECT COUNT(*) FROM ITEMS WHERE status='PENDING'",Long.class);
        var rows=db.queryForList("SELECT "+DISPLAY_COLUMNS+DISPLAY_FROM+" WHERE i.status='PENDING' ORDER BY i.created_at,i.item_id LIMIT ? OFFSET ?",size,(long)page*size);
        return Map.of("content",pageContent(rows,admin,true),"page",page,"size",size,"totalElements",count,"totalPages",(count+size-1)/size);
    }
    @Transactional
    public Map<String,Object> moderateBatch(long admin,ItemController.BatchModeration body) {
        String reason=java.util.stream.Stream.concat(body.reasons()==null?java.util.stream.Stream.empty():body.reasons().stream(),
            java.util.stream.Stream.of(body.note())).filter(Objects::nonNull).map(String::strip).filter(s->!s.isEmpty()).collect(java.util.stream.Collectors.joining(" — "));
        if(reason.length()>500)throw ApiException.bad("Tổng lý do/ghi chú tối đa 500 ký tự.");
        var ids=new TreeSet<>(body.ids());
        // Thứ tự khóa nhất quán; chỉ cần một bài không còn PENDING thì rollback toàn bộ.
        for(long id:ids)moderate(id,admin,"approve".equals(body.decision()),reason);
        return Map.of("updatedCount",ids.size(),"ids",ids.stream().map(String::valueOf).toList());
    }
}
