package com.uit.bookexchange.notification;

import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class NotificationController {
    private final NotificationService service;
    public NotificationController(NotificationService service){this.service=service;}
    public record Announcement(@NotNull UUID requestId,@NotBlank @Size(max=200) String title,
        @NotBlank @Size(max=1000) String message,@Size(max=1000) List<@NotNull @Positive Long> userIds) {}
    @GetMapping("/api/v1/me/notifications") public Object list(@AuthenticationPrincipal Jwt jwt,
        @RequestParam(required=false) Boolean unread,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size){return service.list(Long.parseLong(jwt.getSubject()),unread,page,size);}
    @PutMapping("/api/v1/me/notifications/{id}/read") public Object read(@AuthenticationPrincipal Jwt jwt,@PathVariable long id){return service.read(Long.parseLong(jwt.getSubject()),id);}
    @PutMapping("/api/v1/me/notifications/read-all") public Object readAll(@AuthenticationPrincipal Jwt jwt){return service.read(Long.parseLong(jwt.getSubject()),null);}
    @PostMapping("/api/v1/admin/announcements") @ResponseStatus(HttpStatus.CREATED)
    public Object announce(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Announcement body){return service.announce(Long.parseLong(jwt.getSubject()),body);}
}
