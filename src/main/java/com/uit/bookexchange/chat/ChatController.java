package com.uit.bookexchange.chat;

import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import com.uit.bookexchange.chat.ChatDtos.*;

@RestController
public class ChatController {
    private final ChatService service;
    public ChatController(ChatService service){this.service=service;}
    @PostMapping("/api/v1/conversations")
    public ResponseEntity<?> create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Create r) {
        var result=service.create(Long.parseLong(jwt.getSubject()),r);
        return ResponseEntity.status(result.created()?201:200).body(result.conversation());
    }
    @GetMapping("/api/v1/me/conversations")
    public Object list(@AuthenticationPrincipal Jwt jwt,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {
        return service.list(Long.parseLong(jwt.getSubject()),page,size);
    }
    @GetMapping("/api/v1/conversations/{conversationId}")
    public Object detail(@PathVariable long conversationId,@AuthenticationPrincipal Jwt jwt) {return service.detail(conversationId,Long.parseLong(jwt.getSubject()));}
    @GetMapping("/api/v1/conversations/{conversationId}/messages")
    public Object messages(@PathVariable long conversationId,@AuthenticationPrincipal Jwt jwt,@RequestParam(defaultValue="0") long afterId,@RequestParam(defaultValue="20") int size) {
        return service.messages(conversationId,Long.parseLong(jwt.getSubject()),afterId,size);
    }
    @PostMapping("/api/v1/conversations/{conversationId}/messages") @ResponseStatus(HttpStatus.CREATED)
    public Object send(@PathVariable long conversationId,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Message r) {return service.send(conversationId,Long.parseLong(jwt.getSubject()),r);}
    @PutMapping("/api/v1/conversations/{conversationId}/read-receipt") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void read(@PathVariable long conversationId,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Read r) {service.read(conversationId,Long.parseLong(jwt.getSubject()),r.throughMessageId());}
}
