package com.uit.bookexchange.chat;

import static com.uit.bookexchange.api.SqlSupport.*;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.*;
import com.uit.bookexchange.exchange.TradeGuard;
import com.uit.bookexchange.realtime.RealtimeHub;
import com.uit.bookexchange.chat.ChatDtos.*;

@Service
public class ChatService {
    private static final String CONVERSATION_FIELDS="""
        SELECT c.*,u.user_id AS other_user_id,u.full_name AS other_full_name,u.avatar AS other_avatar,
            i.title AS item_title,i.status AS item_status,i.trade_type AS item_trade_type,
            lm.content AS last_message_content,lm.message_type AS last_message_type,
            (SELECT COUNT(*) FROM MESSAGES m WHERE m.conversation_id=c.conversation_id
                AND m.sender_id<>? AND m.is_read=FALSE) AS unread_count
        FROM CONVERSATIONS c
        JOIN USERS u ON u.user_id=CASE WHEN c.user_one_id=? THEN c.user_two_id ELSE c.user_one_id END
        JOIN ITEMS i ON i.item_id=c.item_id
        LEFT JOIN MESSAGES lm ON lm.message_id=(SELECT MAX(latest.message_id) FROM MESSAGES latest WHERE latest.conversation_id=c.conversation_id)
        """;
    private final JdbcTemplate db;private final TradeGuard guard;
    private final WriteTransactions tx;private final RealtimeHub events;
    public ChatService(JdbcTemplate db,TradeGuard guard,WriteTransactions tx,RealtimeHub events) {
        this.db=db;this.guard=guard;this.tx=tx;this.events=events;
    }
    private static ApiException missing() {return new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy hội thoại hoặc tin nhắn.");}
    private Map<String,Object> conversation(long key,long user,boolean lock) {
        var rows=db.queryForList("SELECT * FROM CONVERSATIONS WHERE conversation_id=?"+(lock?" FOR UPDATE":""),key);
        if(rows.isEmpty())throw missing();var r=rows.getFirst();
        if(id(r,"user_one_id")!=user && id(r,"user_two_id")!=user)throw missing();
        return r;
    }
    private long partner(Map<String,Object> r,long user) {return id(r,"user_one_id")==user?id(r,"user_two_id"):id(r,"user_one_id");}
    public record Created(boolean created,Map<String,Object> conversation) {}
    public Created create(long user,Create r) {
        return tx.run(() -> {
            if(r.otherUserId()==user)throw ApiException.bad("Không thể chat với chính mình.");
            var item=guard.lockItems(r.itemId(),null).get(r.itemId());
            long one=Math.min(user,r.otherUserId()),two=Math.max(user,r.otherUserId());
            var existing=db.queryForList("SELECT conversation_id FROM CONVERSATIONS WHERE item_id=? AND user_one_id=? AND user_two_id=?",Long.class,r.itemId(),one,two);
            if(!existing.isEmpty())return new Created(false,detail(existing.getFirst(),user));
            guard.active(user);guard.active(r.otherUserId());
            if(id(item,"user_id")!=user && id(item,"user_id")!=r.otherUserId())throw ApiException.bad("Một bên hội thoại phải là chủ bài.");
            if(!"AVAILABLE".equals(item.get("status"))) {
                if(!"RESERVED".equals(item.get("status")) || db.queryForObject("SELECT COUNT(*) FROM EXCHANGE_REQUESTS WHERE (target_item_id=? OR offered_item_id=?) AND ((sender_id=? AND receiver_id=?) OR (sender_id=? AND receiver_id=?)) AND status IN ('ACCEPTED','SENDER_CONFIRMED','RECEIVER_CONFIRMED')",Long.class,r.itemId(),r.itemId(),user,r.otherUserId(),r.otherUserId(),user)==0)
                    throw new ApiException(HttpStatus.CONFLICT,"Chỉ mở hội thoại mới cho bài khả dụng hoặc giao dịch đang tham gia.");
            }
            long key=insert(db,"conversation_id","INSERT INTO CONVERSATIONS(item_id,user_one_id,user_two_id) VALUES(?,?,?)",r.itemId(),one,two);
            return new Created(true,detail(key,user));
        });
    }
    @Transactional(readOnly=true)
    public Map<String,Object> detail(long key,long user) {
        var rows=db.queryForList(CONVERSATION_FIELDS+" WHERE c.conversation_id=? AND (c.user_one_id=? OR c.user_two_id=?)",user,user,key,user,user);
        if(rows.isEmpty()) throw missing();
        return conversationResponse(rows.getFirst());
    }
    private Map<String,Object> conversationResponse(Map<String,Object> r) {
        var result = new LinkedHashMap<String,Object>();
        result.put("conversationId", r.get("conversation_id"));
        result.put("itemId", r.get("item_id"));
        result.put("userOneId", r.get("user_one_id"));
        result.put("userTwoId", r.get("user_two_id"));
        result.put("lastMessageAt", time(r.get("last_message_at")));
        result.put("lastMessageContent",r.get("last_message_content"));
        result.put("lastMessageType",r.get("last_message_type"));
        result.put("tradeType",r.get("item_trade_type"));
        var other = new LinkedHashMap<String,Object>();
        other.put("userId", r.get("other_user_id"));
        other.put("fullName", r.get("other_full_name"));
        other.put("avatar", r.get("other_avatar"));
        result.put("otherUser", other);
        result.put("item", Map.of("itemId", r.get("item_id"), "title", r.get("item_title"), "status", r.get("item_status")));
        result.put("unreadCount", r.get("unread_count"));
        return result;
    }
    @Transactional(readOnly=true)
    public Map<String,Object> list(long user,int page,int size) {
        page(page,size);
        long count=db.queryForObject("SELECT COUNT(*) FROM CONVERSATIONS WHERE user_one_id=? OR user_two_id=?",Long.class,user,user);
        var rows=db.queryForList(CONVERSATION_FIELDS+" WHERE c.user_one_id=? OR c.user_two_id=? ORDER BY c.last_message_at IS NULL,c.last_message_at DESC,c.conversation_id DESC LIMIT ? OFFSET ?",user,user,user,user,size,(long)page*size);
        return Map.of("content",rows.stream().map(this::conversationResponse).toList(),"page",page,"size",size,"totalElements",count,"totalPages",(count+size-1)/size);
    }
    private Map<String,Object> message(long key) {
        return db.queryForObject("SELECT * FROM MESSAGES WHERE message_id=?",this::messageResponse,key);
    }
    private Map<String,Object> messageResponse(ResultSet r,int index) throws SQLException {
        return Map.of(
            "messageId",r.getLong("message_id"),"conversationId",r.getLong("conversation_id"),"senderId",r.getLong("sender_id"),
            "messageType",r.getString("message_type"),"content",r.getString("content"),"isRead",r.getBoolean("is_read"),"createdAt",r.getTimestamp("created_at").toInstant());
    }
    public Map<String,Object> send(long key,long user,Message r) {
        String text=r.validatedContent();
        return tx.run(() -> {
            var conversation=conversation(key,user,true);long other=partner(conversation,user);
            guard.active(user);guard.active(other);
            long msg=insert(db,"message_id","INSERT INTO MESSAGES(conversation_id,sender_id,content,message_type) VALUES(?,?,?,?)",key,user,text,r.messageType().name());
            db.update("UPDATE CONVERSATIONS SET last_message_at=CURRENT_TIMESTAMP WHERE conversation_id=?",key);
            var result=message(msg);events.afterCommit(Set.of(user,other),"MESSAGE_CREATED",result);return result;
        });
    }
    @Transactional(readOnly=true)
    public Map<String,Object> messages(long key,long user,long afterId,int size) {
        conversation(key,user,false);
        if(afterId<0 || size<1 || size>50)throw ApiException.bad("afterId phải không âm; size từ 1–50.");
        var rows=db.query("SELECT * FROM MESSAGES WHERE conversation_id=? AND message_id>? ORDER BY message_id LIMIT ?",this::messageResponse,key,afterId,size+1);
        boolean more=rows.size()>size;
        var content=more?List.copyOf(rows.subList(0,size)):rows;
        return Map.of("content",content,"hasMore",more,"nextAfterId",content.isEmpty()?afterId:content.getLast().get("messageId"));
    }
    public void read(long key,long user,long throughId) {
        tx.run(() -> {
            var r=conversation(key,user,true);
            if(db.queryForObject("SELECT COUNT(*) FROM MESSAGES WHERE conversation_id=? AND message_id=?",Long.class,key,throughId)!=1)throw missing();
            db.update("UPDATE MESSAGES SET is_read=TRUE WHERE conversation_id=? AND sender_id<>? AND message_id<=? AND is_read=FALSE",key,user,throughId);
            events.afterCommit(Set.of(user,partner(r,user)),"MESSAGES_READ",Map.of("conversationId",key,"readerId",user,"throughMessageId",throughId));
            return null;
        });
    }
}
