package com.uit.bookexchange.item;

import java.math.BigDecimal;
import java.sql.Statement;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.*;
import org.springframework.web.multipart.MultipartFile;
import com.uit.bookexchange.api.ApiException;

@Service
public class ItemService {
    private final JdbcTemplate db;
    private final ImageStorage storage;
    private final com.uit.bookexchange.exchange.TradeGuard tradeGuard;
    public ItemService(JdbcTemplate db, ImageStorage storage,com.uit.bookexchange.exchange.TradeGuard tradeGuard) { this.db=db; this.storage=storage; this.tradeGuard=tradeGuard; }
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
        var key=new GeneratedKeyHolder();
        db.update(c -> {
            var s=c.prepareStatement("INSERT INTO ITEMS(user_id,category_id,subject_id,campus_id,title,description,trade_type,price,desired_exchange,item_condition,condition_note) VALUES(?,?,?,?,?,?,?,?,?,?,?)",Statement.RETURN_GENERATED_KEYS);
            Object[] values={user,r.categoryId(),r.subjectId(),r.campusId(),r.title().trim(),r.description().trim(),r.tradeType().name(),r.price(),r.desiredExchange(),r.itemCondition(),r.conditionNote()};
            for(int i=0;i<values.length;i++) s.setObject(i+1,values[i]); return s;
        },key);
        return detail(Objects.requireNonNull(key.getKey()).longValue(),user,false);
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
        var r=row(id,false);
        if (!"AVAILABLE".equals(r.get("status")) && !admin && (user==null || number(r,"user_id")!=user)) throw missing();
        var result=new LinkedHashMap<String,Object>();
        String[][] columns={{"itemId","item_id"},{"userId","user_id"},{"categoryId","category_id"},{"subjectId","subject_id"},{"campusId","campus_id"},{"title","title"},{"description","description"},{"tradeType","trade_type"},{"price","price"},{"desiredExchange","desired_exchange"},{"itemCondition","item_condition"},{"conditionNote","condition_note"},{"status","status"},{"createdAt","created_at"},{"updatedAt","updated_at"}};
        for(var pair:columns) result.put(pair[0],r.get(pair[1]));
        if(admin || (user!=null && number(r,"user_id")==user)) result.put("rejectionReason",r.get("rejection_reason"));
        result.put("images",images(id)); return result;
    }
    public List<Map<String,Object>> images(long id) {
        return db.query("SELECT image_id,is_thumbnail,image_position FROM ITEM_IMAGES WHERE item_id=? ORDER BY image_position",(r,n)->Map.<String,Object>of(
            "imageId",r.getLong(1),"isThumbnail",r.getBoolean(2),"position",r.getInt(3),"url","/api/v1/items/"+id+"/images/"+r.getLong(1)+"/content"),id);
    }
    public Map<String,Object> search(String q,Long category,Long subject,Long university,Long campus,
        ItemRequest.TradeType type,BigDecimal min,BigDecimal max,Integer condition,int page,int size,String sort,Long owner,String status) {
        if(page<0 || page>100000 || size<1 || size>50) throw ApiException.bad("page từ 0–100000; size từ 1–50.");
        if(q!=null && q.length()>200) throw ApiException.bad("Từ khóa tối đa 200 ký tự.");
        if((min!=null && min.signum()<0)||(max!=null && max.signum()<0)||(min!=null && max!=null && min.compareTo(max)>0)) throw ApiException.bad("Khoảng giá không hợp lệ.");
        if(condition!=null && (condition<0||condition>100)) throw ApiException.bad("Độ mới từ 0 đến 100.");
        String order=switch(sort) { case "newest" -> "i.created_at DESC,i.item_id DESC"; case "priceAsc" -> "i.price IS NULL,i.price ASC,i.item_id DESC"; case "priceDesc" -> "i.price IS NULL,i.price DESC,i.item_id DESC"; default -> throw ApiException.bad("sort: newest, priceAsc, priceDesc."); };
        var args=new ArrayList<Object>();
        StringBuilder where=new StringBuilder(" FROM ITEMS i JOIN CAMPUSES c ON c.campus_id=i.campus_id WHERE 1=1");
        if(owner==null) where.append(" AND i.status='AVAILABLE'");
        else {
            where.append(" AND i.user_id=?"); args.add(owner);
            if(status!=null) {
                if(!Set.of("PENDING","AVAILABLE","RESERVED","COMPLETED","REJECTED","HIDDEN").contains(status)) throw ApiException.bad("Trạng thái không hợp lệ.");
                where.append(" AND i.status=?");args.add(status);
            }
        }
        if(q!=null && !q.isBlank()) { where.append(" AND MATCH(i.title,i.description) AGAINST (? IN NATURAL LANGUAGE MODE)");args.add(q.trim()); }
        Object[][] filters={{"i.category_id",category},{"i.subject_id",subject},{"c.university_id",university},{"i.campus_id",campus},{"i.trade_type",type==null?null:type.name()}};
        for(var f:filters) if(f[1]!=null) { where.append(" AND ").append(f[0]).append("=?");args.add(f[1]); }
        if(min!=null) {where.append(" AND i.price>=?");args.add(min);}
        if(max!=null) {where.append(" AND i.price<=?");args.add(max);}
        if(condition!=null) {where.append(" AND i.item_condition>=?");args.add(condition);}
        long count=db.queryForObject("SELECT COUNT(*)"+where,Long.class,args.toArray());
        args.add(size);args.add((long)page*size);
        var ids=db.queryForList("SELECT i.item_id"+where+" ORDER BY "+order+" LIMIT ? OFFSET ?",Long.class,args.toArray());
        var content=new ArrayList<Map<String,Object>>();
        for(long id:ids) { try { content.add(detail(id,owner,false)); } catch(ApiException e) { if(e.status!=HttpStatus.NOT_FOUND)throw e; } }
        return Map.of("content",content,"page",page,"size",size,"totalElements",count,"totalPages",(count+size-1)/size);
    }
    @Transactional
    public List<Map<String,Object>> upload(long id,long user,List<MultipartFile> files) {
        owned(id,user);
        var occupied=db.queryForList("SELECT image_position FROM ITEM_IMAGES WHERE item_id=?",Integer.class,id);
        if(files==null || files.isEmpty() || occupied.size()+files.size()>6) throw ApiException.bad("Mỗi bài tối đa 6 ảnh; chọn ít nhất một ảnh.");
        var encoded=files.stream().map(storage::compress).toList();
        var created=new ArrayList<String>();
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override public void afterCompletion(int status) { if(status!=STATUS_COMMITTED) created.forEach(storage::delete); }
        });
        boolean cover=db.queryForObject("SELECT COUNT(*) FROM ITEM_IMAGES WHERE item_id=? AND is_thumbnail=1",Long.class,id)>0;
        for(byte[] bytes:encoded) {
            int position=1; while(occupied.contains(position))position++;
            String name=storage.save(bytes);created.add(name);
            db.update("INSERT INTO ITEM_IMAGES(item_id,image_url,is_thumbnail,image_position) VALUES(?,?,?,?)",id,name,!cover,position);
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
        if(db.queryForObject("SELECT COUNT(*) FROM ITEM_IMAGES WHERE item_id=? AND is_thumbnail=1",Long.class,id)==0) {
            var ids=db.queryForList("SELECT image_id FROM ITEM_IMAGES WHERE item_id=? ORDER BY image_position LIMIT 1",Long.class,id);
            if(!ids.isEmpty())db.update("UPDATE ITEM_IMAGES SET is_thumbnail=1 WHERE image_id=?",ids.getFirst());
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
        db.update("UPDATE ITEM_IMAGES SET is_thumbnail=0 WHERE item_id=?",id);
        db.update("UPDATE ITEM_IMAGES SET is_thumbnail=1 WHERE item_id=? AND image_id=?",id,image);pending(id);
    }
    public java.nio.file.Path content(long id,long image,Long user,boolean admin) {
        detail(id,user,admin);
        var rows=db.queryForList("SELECT image_url FROM ITEM_IMAGES WHERE item_id=? AND image_id=?",String.class,id,image);
        if(rows.isEmpty()) throw missing();
        var path=storage.resolve(rows.getFirst());if(!java.nio.file.Files.isRegularFile(path))throw missing();return path;
    }
    @Transactional
    public Map<String,Object> moderate(long id,long admin,boolean approve,String reason) {
        var r=row(id,true);
        if(!"PENDING".equals(r.get("status")))throw new ApiException(HttpStatus.CONFLICT,"Chỉ duyệt bài đang PENDING.");
        if(!approve && (reason==null||reason.isBlank()))throw ApiException.bad("Cần lý do từ chối.");
        db.update("UPDATE ITEMS SET status=?,approved_by=?,rejection_reason=? WHERE item_id=?",approve?"AVAILABLE":"REJECTED",admin,approve?null:reason.trim(),id);
        return detail(id,admin,true);
    }
    public Object moderationQueue(long admin,int page,int size) {
        if(page<0||page>100000||size<1||size>50) throw ApiException.bad("Phân trang không hợp lệ.");
        long count=db.queryForObject("SELECT COUNT(*) FROM ITEMS WHERE status='PENDING'",Long.class);
        var ids=db.queryForList("SELECT item_id FROM ITEMS WHERE status='PENDING' ORDER BY created_at,item_id LIMIT ? OFFSET ?",Long.class,size,(long)page*size);
        return Map.of("content",ids.stream().map(id->detail(id,admin,true)).toList(),"page",page,"size",size,"totalElements",count,"totalPages",(count+size-1)/size);
    }
}
