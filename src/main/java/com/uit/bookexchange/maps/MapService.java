package com.uit.bookexchange.maps;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.*;
import com.uit.bookexchange.admin.AdminAuditService;
import com.uit.bookexchange.exchange.TradeGuard;
import com.uit.bookexchange.notification.NotificationService;
import com.uit.bookexchange.realtime.RealtimeHub;

@Service
public class MapService {
    private final JdbcTemplate db;private final AdminAuditService audit;private final RealtimeHub events;
    private final TradeGuard guard;private final NotificationService notifications;
    public MapService(JdbcTemplate db,AdminAuditService audit,RealtimeHub events,TradeGuard guard,NotificationService notifications){this.db=db;this.audit=audit;this.events=events;this.guard=guard;this.notifications=notifications;}
    @Transactional(readOnly=true)
    public Object campuses(Long universityId){
        String sql="""
            SELECT c.campus_id AS "campusId",c.university_id AS "universityId",c.campus_name AS "campusName",c.address,
                l.latitude,l.longitude,l.updated_at AS "updatedAt"
            FROM CAMPUSES c LEFT JOIN CAMPUS_LOCATIONS l ON l.campus_id=c.campus_id
            """;
        var rows=universityId==null?db.queryForList(sql+" ORDER BY c.campus_id LIMIT 200"):
            db.queryForList(sql+" WHERE c.university_id=? ORDER BY c.campus_id LIMIT 200",universityId);
        rows.forEach(MapService::links);return Map.of("content",rows,"size",rows.size(),"limit",200);
    }
    private static void links(Map<String,Object> row){
        row.replaceAll((key,value)->SqlSupport.time(value));
        if(row.get("latitude") instanceof Number lat&&row.get("longitude") instanceof Number lon)row.putAll(Coordinates.links(lat.doubleValue(),lon.doubleValue()));
    }
    @Transactional
    public Object campus(long id,long actor,MapController.Point body){
        Coordinates.validate(body.latitude(),body.longitude());
        db.queryForObject("SELECT lock_name FROM ADMIN_LOCKS WHERE lock_name='CATALOG' FOR UPDATE",String.class);
        if(db.queryForList("SELECT campus_id FROM CAMPUSES WHERE campus_id=? FOR UPDATE",id).isEmpty())throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy cơ sở.");
        int count=db.queryForObject("SELECT COUNT(*) FROM CAMPUS_LOCATIONS WHERE campus_id=?",Integer.class,id);
        if(count==0)db.update("INSERT INTO CAMPUS_LOCATIONS(campus_id,latitude,longitude,updated_by) VALUES(?,?,?,?)",id,BigDecimal.valueOf(body.latitude()),BigDecimal.valueOf(body.longitude()),actor);
        else db.update("UPDATE CAMPUS_LOCATIONS SET latitude=?,longitude=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE campus_id=?",BigDecimal.valueOf(body.latitude()),BigDecimal.valueOf(body.longitude()),actor,id);
        audit.record(actor,"CAMPUS_LOCATION_UPDATED","CAMPUS",id,"Cập nhật điểm cơ sở trên bản đồ.");
        var result=db.queryForMap("SELECT campus_id AS \"campusId\",latitude,longitude,updated_at AS \"updatedAt\" FROM CAMPUS_LOCATIONS WHERE campus_id=?",id);
        links(result);return result;
    }
    @Transactional(readOnly=true)
    public Map<String,Object> meeting(long id,long user){
        var rows=db.queryForList("""
            SELECT r.request_id AS "requestId",r.meeting_location AS address,r.meeting_time AS "meetingTime",
                m.latitude,m.longitude,COALESCE(m.version,0) AS version,m.updated_by AS "updatedBy",m.updated_at AS "updatedAt"
            FROM EXCHANGE_REQUESTS r LEFT JOIN EXCHANGE_MEETINGS m ON m.request_id=r.request_id
            WHERE r.request_id=? AND (r.sender_id=? OR r.receiver_id=?)
            """,id,user,user);
        if(rows.isEmpty())throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy điểm hẹn/giao dịch.");
        var result=rows.getFirst();links(result);return result;
    }
    @Transactional
    public Object update(long id,long user,MapController.Meeting body){
        Coordinates.validate(body.latitude(),body.longitude());String address=InputText.clean(body.address());
        if(address==null||address.isBlank()||!body.meetingTime().toInstant().isAfter(Instant.now()))throw ApiException.bad("Địa chỉ không được rỗng; thời gian hẹn phải ở tương lai.");
        var rows=db.queryForList("SELECT sender_id,receiver_id,status FROM EXCHANGE_REQUESTS WHERE request_id=? AND (sender_id=? OR receiver_id=?) FOR UPDATE",id,user,user);
        if(rows.isEmpty())throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy điểm hẹn/giao dịch.");
        var row=rows.getFirst();
        if(!Set.of("PENDING","ACCEPTED").contains(row.get("status")))throw new ApiException(HttpStatus.CONFLICT,"Chỉ đổi điểm hẹn khi giao dịch PENDING hoặc ACCEPTED, trước xác nhận bàn giao.");
        long sender=SqlSupport.id(row,"sender_id"),receiver=SqlSupport.id(row,"receiver_id");guard.active(sender);guard.active(receiver);
        var versions=db.queryForList("SELECT version FROM EXCHANGE_MEETINGS WHERE request_id=?",Integer.class,id);
        int version=versions.isEmpty()?0:versions.getFirst();
        if(version!=body.expectedVersion())throw new ApiException(HttpStatus.CONFLICT,"Điểm hẹn đã được bên kia cập nhật. Hãy tải lại trước khi sửa.");
        if(version==0)db.update("INSERT INTO EXCHANGE_MEETINGS(request_id,latitude,longitude,version,updated_by) VALUES(?,?,?,?,?)",id,BigDecimal.valueOf(body.latitude()),BigDecimal.valueOf(body.longitude()),1,user);
        else db.update("UPDATE EXCHANGE_MEETINGS SET latitude=?,longitude=?,version=?,updated_by=?,updated_at=CURRENT_TIMESTAMP WHERE request_id=?",BigDecimal.valueOf(body.latitude()),BigDecimal.valueOf(body.longitude()),version+1,user,id);
        db.update("UPDATE EXCHANGE_REQUESTS SET meeting_location=?,meeting_time=? WHERE request_id=?",address,Timestamp.from(body.meetingTime().toInstant()),id);
        var result=meeting(id,user);events.afterCommit(Set.of(sender,receiver),"MEETING_UPDATED",result);
        notifications.send(user==sender?receiver:sender,"Điểm hẹn đã được cập nhật","Đối tác đã cập nhật địa điểm/thời gian của giao dịch #"+id+".","EXCHANGE",id);
        return result;
    }
}
