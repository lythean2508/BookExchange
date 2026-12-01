package com.uit.bookexchange.exchange;

import static com.uit.bookexchange.api.SqlSupport.*;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.*;
import com.uit.bookexchange.realtime.RealtimeHub;
import com.uit.bookexchange.exchange.ExchangeDtos.*;

@Service
public class ExchangeService {
    @org.springframework.beans.factory.annotation.Autowired private com.uit.bookexchange.notification.NotificationService notifications;

    private static final String SUMMARY_FIELDS="""
        SELECT r.*,t.user_id AS target_owner_id,t.title AS target_title,t.trade_type AS target_trade_type,
            t.status AS target_status,t.price AS target_price,
            o.user_id AS offered_owner_id,o.title AS offered_title,o.trade_type AS offered_trade_type,
            o.status AS offered_status,o.price AS offered_price,
            sr.rating AS sender_review_score,rr.rating AS receiver_review_score,
            su.full_name AS sender_name,su.trust_score AS sender_score,sv.university_name AS sender_school,
            ru.full_name AS receiver_name,ru.trust_score AS receiver_score,rv.university_name AS receiver_school,
            (SELECT im.image_id FROM ITEM_IMAGES im WHERE im.item_id=t.item_id AND im.is_thumbnail=TRUE LIMIT 1) AS target_image_id,
            (SELECT im.image_id FROM ITEM_IMAGES im WHERE im.item_id=o.item_id AND im.is_thumbnail=TRUE LIMIT 1) AS offered_image_id
        FROM EXCHANGE_REQUESTS r
        JOIN ITEMS t ON t.item_id=r.target_item_id
        LEFT JOIN ITEMS o ON o.item_id=r.offered_item_id
        LEFT JOIN REVIEWS sr ON sr.request_id=r.request_id AND sr.reviewer_id=r.sender_id
        LEFT JOIN REVIEWS rr ON rr.request_id=r.request_id AND rr.reviewer_id=r.receiver_id
        JOIN USERS su ON su.user_id=r.sender_id JOIN UNIVERSITIES sv ON sv.university_id=su.university_id
        JOIN USERS ru ON ru.user_id=r.receiver_id JOIN UNIVERSITIES rv ON rv.university_id=ru.university_id
        """;
    private final JdbcTemplate db; private final TradeGuard guard;
    private final WriteTransactions tx; private final RealtimeHub events;
    public ExchangeService(JdbcTemplate db,TradeGuard guard,WriteTransactions tx,RealtimeHub events) {
        this.db=db;this.guard=guard;this.tx=tx;this.events=events;
    }
    private static ApiException conflict(String message) { return new ApiException(HttpStatus.CONFLICT,message); }
    Map<String,Object> row(long request,boolean lock) {
        var rows=db.queryForList("SELECT * FROM EXCHANGE_REQUESTS WHERE request_id=?"+(lock?" FOR UPDATE":""),request);
        if(rows.isEmpty())throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy đề xuất.");
        return rows.getFirst();
    }
    void participant(Map<String,Object> r,long user) {
        if(id(r,"sender_id")!=user && id(r,"receiver_id")!=user)
            throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy đề xuất.");
    }
    private void terms(Map<String,Object> target,Map<String,Object> offered,long sender,BigDecimal amount) {
        if(id(target,"user_id")==sender)throw ApiException.bad("Không thể gửi đề xuất cho bài của chính mình.");
        guard.available(target); guard.active(sender); guard.active(id(target,"user_id"));
        switch((String)target.get("trade_type")) {
            case "GIVEAWAY" -> { if(offered!=null || amount.signum()!=0)throw ApiException.bad("Nhận đồ tặng không kèm đồ đối ứng hoặc tiền."); }
            case "SALE" -> { if(offered!=null || amount.signum()<=0)throw ApiException.bad("Đề xuất mua cần giá lớn hơn 0 và không có đồ đối ứng."); }
            case "EXCHANGE" -> {
                if(offered==null || amount.signum()!=0)throw ApiException.bad("Đổi ngang cần món đồ đối ứng và tiền bằng 0.");
                if(id(target,"item_id")==id(offered,"item_id"))throw ApiException.bad("Hai món đồ phải khác nhau.");
                if(id(offered,"user_id")!=sender)throw new ApiException(HttpStatus.FORBIDDEN,"Món đồ đem đổi phải thuộc bạn.");
                guard.available(offered);
            }
            default -> throw conflict("Loại giao dịch không hợp lệ.");
        }
    }
    public Map<String,Object> create(long targetId,long sender,Create r) {
        return tx.run(() -> {
            var items=guard.lockItems(targetId,r.offeredItemId());
            var target=items.get(targetId);var offered=r.offeredItemId()==null?null:items.get(r.offeredItemId());
            BigDecimal amount=r.compensationAmount()!=null?r.compensationAmount():
                ("SALE".equals(target.get("trade_type"))?(BigDecimal)target.get("price"):BigDecimal.ZERO);
            terms(target,offered,sender,amount);
            if(!db.queryForList("SELECT request_id FROM EXCHANGE_REQUESTS WHERE target_item_id=? AND sender_id=? AND status='PENDING' FOR UPDATE",targetId,sender).isEmpty())
                throw conflict("Bạn đã có một đề xuất đang chờ cho bài này.");
            long request=insert(db,"request_id","INSERT INTO EXCHANGE_REQUESTS(sender_id,receiver_id,target_item_id,offered_item_id,compensation_amount,meeting_location,meeting_time,note) VALUES(?,?,?,?,?,?,?,?)",
                sender,id(target,"user_id"),targetId,r.offeredItemId(),amount,r.meetingLocation(),r.meetingTime()==null?null:Timestamp.from(r.meetingTime().toInstant()),r.note());
            var result=detail(request,sender); emit(row(request,false),result,sender); return result;
        });
    }
    public Map<String,Object> decide(long request,long user,boolean accept) {
        return tx.run(() -> {
            var initial=row(request,false);participant(initial,user);
            var items=guard.lockItems(id(initial,"target_item_id"),(Long)initial.get("offered_item_id"));
            var r=row(request,true);participant(r,user);
            if(id(r,"receiver_id")!=user)throw new ApiException(HttpStatus.FORBIDDEN,"Chỉ chủ bài nhận đề xuất được chấp nhận hoặc từ chối.");
            if(!"PENDING".equals(r.get("status")))throw conflict("Đề xuất không còn đang chờ.");
            if(accept) {
                terms(items.get(id(r,"target_item_id")),r.get("offered_item_id")==null?null:items.get((Long)r.get("offered_item_id")),id(r,"sender_id"),(BigDecimal)r.get("compensation_amount"));
                for(long item:items.keySet()) db.update("UPDATE ITEMS SET status='RESERVED' WHERE item_id=?",item);
            }
            db.update("UPDATE EXCHANGE_REQUESTS SET status=? WHERE request_id=?",accept?"ACCEPTED":"REJECTED",request);
            if(accept)guard.cancelCompetitors(items.keySet(),request);
            var result=detail(request,user);emit(r,result,user);return result;
        });
    }
    public Map<String,Object> cancel(long request,long user) {
        return tx.run(() -> {
            var initial=row(request,false);participant(initial,user);
            var items=guard.lockItems(id(initial,"target_item_id"),(Long)initial.get("offered_item_id"));
            var r=row(request,true);participant(r,user);
            String state=(String)r.get("status");
            if("CANCELLED".equals(state))return detail(request,user);
            if(!Set.of("PENDING","ACCEPTED").contains(state))throw conflict("Chỉ hủy khi đề xuất đang chờ hoặc chưa có bên nào xác nhận hoàn tất.");
            if("ACCEPTED".equals(state)) {
                for(var item:items.values()) {
                    if(!"RESERVED".equals(item.get("status")))throw conflict("Trạng thái món đồ không khớp giao dịch.");
                    long itemId=id(item,"item_id");
                    if(!db.queryForList("SELECT request_id FROM EXCHANGE_REQUESTS WHERE request_id<>? AND status IN ('ACCEPTED','SENDER_CONFIRMED','RECEIVER_CONFIRMED') AND (target_item_id=? OR offered_item_id=?) FOR UPDATE",request,itemId,itemId).isEmpty())
                        throw conflict("Món đồ đang gắn với giao dịch khác.");
                }
                for(long item:items.keySet())db.update("UPDATE ITEMS SET status='AVAILABLE' WHERE item_id=?",item);
            }
            db.update("UPDATE EXCHANGE_REQUESTS SET status='CANCELLED' WHERE request_id=?",request);
            var result=detail(request,user);emit(r,result,user);return result;
        });
    }
    public Map<String,Object> confirmCompletion(long request,long user) {
        return tx.run(() -> {
            var initial=row(request,false);participant(initial,user);
            // Match the lock order used by decision, cancellation and item changes.
            var items=guard.lockItems(id(initial,"target_item_id"),(Long)initial.get("offered_item_id"));
            var exchange=row(request,true);participant(exchange,user);
            String state=(String)exchange.get("status");
            String ownConfirmation=id(exchange,"sender_id")==user?"SENDER_CONFIRMED":"RECEIVER_CONFIRMED";
            if ("COMPLETED".equals(state) || ownConfirmation.equals(state)) return detail(request,user);
            if (!Set.of("ACCEPTED","SENDER_CONFIRMED","RECEIVER_CONFIRMED").contains(state))
                throw conflict("Chỉ xác nhận hoàn tất đề xuất đã được chấp nhận.");
            for (var item:items.values()) {
                long itemId=id(item,"item_id");
                long owner=id(exchange,itemId==id(exchange,"target_item_id")?"receiver_id":"sender_id");
                if (!"RESERVED".equals(item.get("status")) || id(item,"user_id")!=owner)
                    throw conflict("Trạng thái món đồ không khớp giao dịch.");
            }
            if ("ACCEPTED".equals(state)) {
                db.update("UPDATE EXCHANGE_REQUESTS SET status=? WHERE request_id=?",ownConfirmation,request);
            } else {
                for (long itemId:items.keySet())
                    db.update("UPDATE ITEMS SET status='COMPLETED' WHERE item_id=?",itemId);
                db.update("UPDATE EXCHANGE_REQUESTS SET status='COMPLETED',completed_at=CURRENT_TIMESTAMP WHERE request_id=?",request);
            }
            var result=detail(request,user);emit(exchange,result,user);return result;
        });
    }

    private void emit(Map<String,Object> r,Map<String,Object> data,long actor) {
        if(notifications!=null)notifications.send(actor==id(r,"sender_id")?id(r,"receiver_id"):id(r,"sender_id"),"Cập nhật giao dịch","Giao dịch #"+data.get("requestId")+" có trạng thái "+data.get("status")+".","EXCHANGE",((Number)data.get("requestId")).longValue());
        events.afterCommit(Set.of(id(r,"sender_id"),id(r,"receiver_id")),"EXCHANGE_UPDATED",data);
    }
    @Transactional(readOnly=true)
    public Map<String,Object> detail(long request,long user) {
        var rows=db.queryForList(SUMMARY_FIELDS+" WHERE r.request_id=? AND (r.sender_id=? OR r.receiver_id=?)",request,user,user);
        if(rows.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy đề xuất.");
        return requestResponse(rows.getFirst());
    }
    private Map<String,Object> requestResponse(Map<String,Object> r) {
        var result=new LinkedHashMap<String,Object>();
        String[][] columns={{"requestId","request_id"},{"senderId","sender_id"},{"receiverId","receiver_id"},{"targetItemId","target_item_id"},{"offeredItemId","offered_item_id"},{"compensationAmount","compensation_amount"},{"meetingLocation","meeting_location"},{"meetingTime","meeting_time"},{"note","note"},{"status","status"},{"createdAt","created_at"},{"updatedAt","updated_at"},{"completedAt","completed_at"}};
        for(var pair:columns)result.put(pair[0],time(r.get(pair[1])));
        result.put("targetItem",itemSummary(r,"target"));
        result.put("offeredItem",r.get("offered_item_id")==null?null:itemSummary(r,"offered"));
        result.put("senderReviewScore",r.get("sender_review_score"));
        result.put("receiverReviewScore",r.get("receiver_review_score"));
        for(String side:List.of("sender","receiver")) {
            var person=new LinkedHashMap<String,Object>();
            person.put("userId",r.get(side+"_id"));person.put("fullName",r.get(side+"_name"));
            person.put("trustScore",r.get(side+"_score"));person.put("schoolShort",r.get(side+"_school"));
            result.put(side,person);
        }
        return result;
    }
    private Map<String,Object> itemSummary(Map<String,Object> r,String prefix) {
        var result = new LinkedHashMap<String,Object>();
        result.put("itemId", r.get(prefix+"_item_id"));
        result.put("ownerId", r.get(prefix+"_owner_id"));
        result.put("title", r.get(prefix+"_title"));
        result.put("tradeType", r.get(prefix+"_trade_type"));
        result.put("status", r.get(prefix+"_status"));
        result.put("price", r.get(prefix+"_price"));
        Object image=r.get(prefix+"_image_id");
        result.put("thumbnailUrl",image==null?null:"/api/v1/items/"+r.get(prefix+"_item_id")+"/images/"+image+"/content");
        return result;
    }
    @Transactional(readOnly=true)
    public Map<String,Object> list(long user,Direction direction,Status status,int page,int size) {
        page(page,size);var args=new ArrayList<Object>();
        String where=switch(direction) {case SENT -> "r.sender_id=?";case RECEIVED -> "r.receiver_id=?";case ALL -> "(r.sender_id=? OR r.receiver_id=?)";};
        args.add(user);if(direction==Direction.ALL)args.add(user);
        if(status!=null){where+=" AND r.status=?";args.add(status.name());}
        long count=db.queryForObject("SELECT COUNT(*) FROM EXCHANGE_REQUESTS r WHERE "+where,Long.class,args.toArray());
        args.add(size);args.add((long)page*size);
        var rows=db.queryForList(SUMMARY_FIELDS+" WHERE "+where+" ORDER BY r.created_at DESC,r.request_id DESC LIMIT ? OFFSET ?",args.toArray());
        return Map.of("content",rows.stream().map(this::requestResponse).toList(),"page",page,"size",size,"totalElements",count,"totalPages",(count+size-1)/size);
    }
}
