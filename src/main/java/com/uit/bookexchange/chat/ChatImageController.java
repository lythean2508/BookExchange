package com.uit.bookexchange.chat;

import java.util.*;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.uit.bookexchange.api.*;
import com.uit.bookexchange.exchange.TradeGuard;
import com.uit.bookexchange.item.ImageStorage;
import com.uit.bookexchange.realtime.RealtimeHub;

/** Ảnh hội thoại lưu trong DB, chỉ hai người tham gia được đọc/gửi. */
@RestController
public class ChatImageController {
    private final JdbcTemplate db;private final ImageStorage images;private final TradeGuard guard;private final RealtimeHub events;
    public ChatImageController(JdbcTemplate db,ImageStorage images,TradeGuard guard,RealtimeHub events){this.db=db;this.images=images;this.guard=guard;this.events=events;}
    private ApiException missing(){return new ApiException(HttpStatus.NOT_FOUND,"Không tìm thấy hội thoại hoặc ảnh.");}
    @PostMapping(value="/api/v1/conversations/{id}/images",consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED) @Transactional
    public Object upload(@AuthenticationPrincipal Jwt jwt,@PathVariable long id,@RequestPart("file") MultipartFile file){
        long user=Long.parseLong(jwt.getSubject());
        var rows=db.queryForList("SELECT user_one_id,user_two_id FROM CONVERSATIONS WHERE conversation_id=? AND (user_one_id=? OR user_two_id=?) FOR UPDATE",id,user,user);
        if(rows.isEmpty())throw missing();
        long one=SqlSupport.id(rows.getFirst(),"user_one_id"),two=SqlSupport.id(rows.getFirst(),"user_two_id");guard.active(one);guard.active(two);
        byte[] bytes=images.compress(file);String imageId=UUID.randomUUID().toString();
        String url="/api/v1/conversations/"+id+"/images/"+imageId;
        long message=SqlSupport.insert(db,"message_id","INSERT INTO MESSAGES(conversation_id,sender_id,content,message_type) VALUES(?,?,?,'IMAGE')",id,user,url);
        db.update("INSERT INTO CHAT_IMAGES(image_id,message_id,conversation_id,image_data) VALUES(?,?,?,?)",imageId,message,id,bytes);
        db.update("UPDATE CONVERSATIONS SET last_message_at=CURRENT_TIMESTAMP WHERE conversation_id=?",id);
        var result=db.queryForMap("""
            SELECT message_id AS "messageId",conversation_id AS "conversationId",sender_id AS "senderId",
                content,message_type AS "messageType",is_read AS "isRead",created_at AS "createdAt" FROM MESSAGES WHERE message_id=?
            """,message);
        events.afterCommit(Set.of(one,two),"MESSAGE_CREATED",result);return result;
    }
    @GetMapping("/api/v1/conversations/{id}/images/{imageId}")
    public ResponseEntity<byte[]> content(@AuthenticationPrincipal Jwt jwt,@PathVariable long id,@PathVariable String imageId){
        long user=Long.parseLong(jwt.getSubject());
        if(imageId==null||!imageId.matches("[a-f0-9-]{36}"))throw missing();
        var rows=db.queryForList("""
            SELECT i.image_data FROM CHAT_IMAGES i JOIN CONVERSATIONS c ON c.conversation_id=i.conversation_id
            WHERE i.image_id=? AND c.conversation_id=? AND (c.user_one_id=? OR c.user_two_id=?)
            """,imageId,id,user,user);
        if(rows.isEmpty())throw missing();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).contentType(MediaType.IMAGE_JPEG)
            .header("X-Content-Type-Options","nosniff").body((byte[])rows.getFirst().get("image_data"));
    }
}
