package com.uit.bookexchange.notification;

import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.*;
import com.uit.bookexchange.admin.AdminAuditService;
import com.uit.bookexchange.realtime.RealtimeHub;

@Service
public class NotificationService {
    private static final String FIELDS="""
        SELECT notification_id AS "notificationId",title,message,type,reference_id AS "referenceId",
            is_read AS "isRead",created_at AS "createdAt" FROM NOTIFICATIONS
        """;
    private final JdbcTemplate db;private final RealtimeHub events;private final AdminAuditService audit;
    public NotificationService(JdbcTemplate db,RealtimeHub events,AdminAuditService audit){this.db=db;this.events=events;this.audit=audit;}
    @Transactional
    public void send(long user,String title,String message,String type,Long reference){
        long id=SqlSupport.insert(db,"notification_id","INSERT INTO NOTIFICATIONS(user_id,title,message,type,reference_id) VALUES(?,?,?,?,?)",user,title,message,type,reference);
        events.afterCommit(Set.of(user),"NOTIFICATION_CREATED",db.queryForMap(FIELDS+" WHERE notification_id=?",id));
    }
    @Transactional(readOnly=true)
    public Map<String,Object> list(long user,Boolean unread,int page,int size){
        SqlSupport.page(page,size);String where=" WHERE user_id=?"+(Boolean.TRUE.equals(unread)?" AND is_read=FALSE":"");
        long total=db.queryForObject("SELECT COUNT(*) FROM NOTIFICATIONS"+where,Long.class,user);
        long unreadCount=db.queryForObject("SELECT COUNT(*) FROM NOTIFICATIONS WHERE user_id=? AND is_read=FALSE",Long.class,user);
        return Map.of("content",db.queryForList(FIELDS+where+" ORDER BY notification_id DESC LIMIT ? OFFSET ?",user,size,(long)page*size),
            "page",page,"size",size,"totalElements",total,"totalPages",(total+size-1)/size,"unreadCount",unreadCount);
    }
    @Transactional
    public Map<String,Object> read(long user,Long id){
        if(id!=null&&db.queryForObject("SELECT COUNT(*) FROM NOTIFICATIONS WHERE notification_id=? AND user_id=?",Long.class,id,user)!=1)
            throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy thông báo.");
        int changed=id==null?db.update("UPDATE NOTIFICATIONS SET is_read=TRUE WHERE user_id=? AND is_read=FALSE",user):
            db.update("UPDATE NOTIFICATIONS SET is_read=TRUE WHERE user_id=? AND notification_id=? AND is_read=FALSE",user,id);
        var result=Map.<String,Object>of("updatedCount",changed,"unreadCount",db.queryForObject("SELECT COUNT(*) FROM NOTIFICATIONS WHERE user_id=? AND is_read=FALSE",Long.class,user));
        events.afterCommit(Set.of(user),"NOTIFICATIONS_READ",result);return result;
    }
    @Transactional
    public Map<String,Object> announce(long actor,NotificationController.Announcement body){
        String title=InputText.clean(body.title()),message=InputText.clean(body.message());
        if(title.isBlank()||message.isBlank())throw ApiException.bad("Tiêu đề và nội dung không được để trống.");
        var requested=body.userIds()==null?null:new TreeSet<>(body.userIds());
        if(requested!=null&&requested.isEmpty())throw ApiException.bad("Danh sách người nhận không được rỗng.");
        db.queryForObject("SELECT lock_name FROM ADMIN_LOCKS WHERE lock_name='ANNOUNCEMENTS' FOR UPDATE",String.class);
        var previous=db.queryForList("SELECT * FROM ADMIN_ANNOUNCEMENTS WHERE request_key=?",body.requestId().toString());
        // Lưu dấu vân tay nội dung/người nhận để không đổi payload khi retry.
        String fingerprint=title+"\n"+message+"\n"+(requested==null?"ALL_ACTIVE":requested.toString());
        String checksum=sha256(fingerprint);
        if(!previous.isEmpty()){
            var row=previous.getFirst();
            if(SqlSupport.id(row,"actor_id")!=actor||!checksum.equals(row.get("payload_hash")))
                throw new ApiException(HttpStatus.CONFLICT,"requestId đã dùng cho một thông báo khác.");
            return Map.of("announcementId",row.get("announcement_id"),"recipientCount",row.get("recipient_count"),"replayed",true);
        }
        var args=new ArrayList<Object>();String where=" WHERE status='ACTIVE'";
        if(requested!=null){where+=" AND user_id IN ("+String.join(",",Collections.nCopies(requested.size(),"?"))+")";args.addAll(requested);}
        var recipients=db.queryForList("SELECT user_id FROM USERS"+where+" ORDER BY user_id LIMIT 1001",Long.class,args.toArray());
        if(recipients.size()>1000)throw ApiException.bad("Mỗi lần gửi tối đa 1000 người; hãy chia nhóm người nhận.");
        if(requested!=null&&recipients.size()!=requested.size())throw ApiException.bad("Người nhận phải tồn tại và có trạng thái ACTIVE.");
        long id=SqlSupport.insert(db,"announcement_id","INSERT INTO ADMIN_ANNOUNCEMENTS(request_key,actor_id,title,message,payload_hash,recipient_count) VALUES(?,?,?,?,?,?)",body.requestId().toString(),actor,title,message,checksum,recipients.size());
        if(!recipients.isEmpty()) {
            var insertArgs=new ArrayList<Object>();insertArgs.add(title);insertArgs.add(message);insertArgs.addAll(recipients);
            db.update("INSERT INTO NOTIFICATIONS(user_id,title,message,type,reference_id) SELECT user_id,?,?,'SYSTEM',NULL FROM USERS WHERE user_id IN ("+String.join(",",Collections.nCopies(recipients.size(),"?"))+")",insertArgs.toArray());
            events.afterCommit(Set.copyOf(recipients),"NOTIFICATIONS_AVAILABLE",Map.of("announcementId",id));
        }
        audit.record(actor,"SYSTEM_ANNOUNCEMENT","ANNOUNCEMENT",id,"Gửi thông báo tới "+recipients.size()+" tài khoản.");
        return Map.of("announcementId",id,"recipientCount",recipients.size(),"replayed",false);
    }
    private static String sha256(String value){
        try{return java.util.HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(value.getBytes(java.nio.charset.StandardCharsets.UTF_8)));}
        catch(java.security.NoSuchAlgorithmException e){throw new IllegalStateException(e);}
    }
}
