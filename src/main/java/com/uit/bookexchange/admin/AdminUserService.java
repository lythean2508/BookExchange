package com.uit.bookexchange.admin;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.*;
import com.uit.bookexchange.notification.NotificationService;

@Service
public class AdminUserService {
    private static final String SELECT="""
        SELECT u.user_id AS "userId",u.email,u.full_name AS "fullName",u.student_code AS "studentCode",
            u.university_id AS "universityId",u.campus_id AS "campusId",u.phone,u.avatar,
            u.trust_score AS "trustScore",u.status,r.role_name AS role,u.banned_reason AS "bannedReason",
            u.created_at AS "createdAt",u.updated_at AS "updatedAt"
        FROM USERS u JOIN ROLES r ON r.role_id=u.role_id
        """;
    private final JdbcTemplate db;
    private final AdminAuditService audit;
    private final NotificationService notifications;
    public AdminUserService(JdbcTemplate db,AdminAuditService audit,NotificationService notifications) {
        this.db=db;this.audit=audit;this.notifications=notifications;
    }
    public enum Action { LOCK, UNLOCK, WARN }
    public enum Role { MEMBER, ADMIN }
    public enum Status { PENDING_VERIFICATION, ACTIVE, LOCKED }
    @Transactional(readOnly=true)
    public Map<String,Object> list(String q,Status status,Long universityId,int page,int size) {
        SqlSupport.page(page,size);q=InputText.clean(q);
        if(q!=null&&q.length()>100)throw ApiException.bad("Từ khóa tối đa 100 ký tự.");
        var args=new ArrayList<Object>();var where=new StringBuilder(" WHERE 1=1");
        if(q!=null&&!q.isBlank()) {where.append(" AND (LOWER(u.email) LIKE ? OR LOWER(u.full_name) LIKE ? OR LOWER(u.student_code) LIKE ?)");for(int n=0;n<3;n++)args.add("%"+q.toLowerCase(Locale.ROOT)+"%");}
        if(status!=null){where.append(" AND u.status=?");args.add(status.name());}
        if(universityId!=null){where.append(" AND u.university_id=?");args.add(universityId);}
        long total=db.queryForObject("SELECT COUNT(*) FROM USERS u"+where,Long.class,args.toArray());
        args.add(size);args.add((long)page*size);
        var content=db.queryForList(SELECT+where+" ORDER BY u.user_id DESC LIMIT ? OFFSET ?",args.toArray());
        return Map.of("content",content,"page",page,"size",size,"totalElements",total,"totalPages",(total+size-1)/size);
    }
    @Transactional(readOnly=true)
    public Map<String,Object> detail(long user) {
        var rows=db.queryForList(SELECT+" WHERE u.user_id=?",user);
        if(rows.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy tài khoản.");
        var result=new LinkedHashMap<>(rows.getFirst());
        result.put("notes",db.queryForList("""
            SELECT note_id AS "noteId",admin_id AS "adminId",note,created_at AS "createdAt"
            FROM USER_ADMIN_NOTES WHERE user_id=? ORDER BY note_id DESC LIMIT 20
            """,user));
        return result;
    }
    private Map<String,Object> lock(long target) {
        // Một khóa chung ngăn hai Admin đồng thời tự loại bỏ người quản trị cuối.
        db.queryForObject("SELECT lock_name FROM ADMIN_LOCKS WHERE lock_name='USERS' FOR UPDATE",String.class);
        var rows=db.queryForList(SELECT+" WHERE u.user_id=? FOR UPDATE",target);
        if(rows.isEmpty())throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy tài khoản.");
        return rows.getFirst();
    }
    static void protect(long actor,long target,boolean removingAdmin,String role,String status,long activeAdmins) {
        if(actor==target)throw new ApiException(HttpStatus.CONFLICT,"Không thể tự khóa hoặc thay đổi vai trò của chính mình.");
        if(removingAdmin&&"ADMIN".equals(role)&&"ACTIVE".equals(status)&&activeAdmins<=1)
            throw new ApiException(HttpStatus.CONFLICT,"Phải giữ ít nhất một Admin đang hoạt động.");
    }
    private long adminCount() {
        return db.queryForObject("SELECT COUNT(*) FROM USERS u JOIN ROLES r ON r.role_id=u.role_id WHERE r.role_name='ADMIN' AND u.status='ACTIVE'",Long.class);
    }
    @Transactional
    public Map<String,Object> action(long actor,long target,Action action,String reason) {
        var user=lock(target);String state=(String)user.get("status");
        reason=InputText.clean(reason);
        if(action!=Action.UNLOCK&&(reason==null||reason.isBlank()))throw ApiException.bad("Cần ghi rõ lý do.");
        if(reason!=null&&reason.length()>500)throw ApiException.bad("Lý do tối đa 500 ký tự.");
        if(action==Action.LOCK) {
            protect(actor,target,true,(String)user.get("role"),state,adminCount());
            if(!"ACTIVE".equals(state))throw new ApiException(HttpStatus.CONFLICT,"Chỉ khóa tài khoản ACTIVE; không thay thế bước xác minh OTP.");
            db.update("UPDATE USERS SET status='LOCKED',banned_reason=? WHERE user_id=?",reason,target);
            revoke(target);
            db.update("UPDATE ITEMS SET status='HIDDEN' WHERE user_id=? AND status IN ('AVAILABLE','PENDING')",target);
        } else if(action==Action.UNLOCK) {
            if(!"LOCKED".equals(state))throw new ApiException(HttpStatus.CONFLICT,"Tài khoản chưa bị khóa.");
            db.update("UPDATE USERS SET status='ACTIVE',banned_reason=NULL WHERE user_id=?",target);
        } else notifications.send(target,"Nhắc nhở từ quản trị viên",reason,"SYSTEM",null);
        audit.record(actor,"USER_"+action.name(),"USER",target,reason==null?"Mở khóa tài khoản.":reason);
        return detail(target);
    }
    @Transactional
    public Map<String,Object> role(long actor,long target,Role role) {
        var user=lock(target);
        protect(actor,target,role!=Role.ADMIN,(String)user.get("role"),(String)user.get("status"),adminCount());
        if(!"ACTIVE".equals(user.get("status")))throw new ApiException(HttpStatus.CONFLICT,"Chỉ cấp quyền cho tài khoản ACTIVE đã xác minh.");
        if(!role.name().equals(user.get("role"))) {
            db.update("UPDATE USERS SET role_id=(SELECT role_id FROM ROLES WHERE role_name=?) WHERE user_id=?",role.name(),target);
            revoke(target);
            audit.record(actor,"USER_ROLE_CHANGED","USER",target,"Vai trò mới: "+role.name());
        }
        return detail(target);
    }
    private void revoke(long user){
        if(db.queryForObject("SELECT COUNT(*) FROM USER_AUTH_VERSIONS WHERE user_id=?",Long.class,user)==0)
            db.update("INSERT INTO USER_AUTH_VERSIONS(user_id,version) VALUES(?,1)",user);
        else db.update("UPDATE USER_AUTH_VERSIONS SET version=version+1 WHERE user_id=?",user);
    }
    @Transactional
    public Map<String,Object> note(long actor,long target,String note) {
        lock(target);note=InputText.clean(note);
        if(note==null||note.isBlank()||note.length()>1000)throw ApiException.bad("Ghi chú từ 1–1000 ký tự.");
        var latest=db.queryForList("SELECT admin_id,note FROM USER_ADMIN_NOTES WHERE user_id=? ORDER BY note_id DESC LIMIT 1",target);
        if(!latest.isEmpty()&&SqlSupport.id(latest.getFirst(),"admin_id")==actor&&note.equals(latest.getFirst().get("note")))return detail(target);
        db.update("INSERT INTO USER_ADMIN_NOTES(user_id,admin_id,note) VALUES(?,?,?)",target,actor,note);
        audit.record(actor,"USER_NOTE_ADDED","USER",target,"Thêm ghi chú nội bộ.");
        return detail(target);
    }
}
