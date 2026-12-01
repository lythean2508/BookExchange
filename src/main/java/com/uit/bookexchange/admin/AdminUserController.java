package com.uit.bookexchange.admin;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/admin")
public class AdminUserController {
    private final AdminUserService users;private final AdminAuditService audit;
    public AdminUserController(AdminUserService users,AdminAuditService audit){this.users=users;this.audit=audit;}
    public record ActionBody(@NotNull AdminUserService.Action action,@Size(max=500) String reason) {}
    public record RoleBody(@NotNull AdminUserService.Role role) {}
    public record NoteBody(@NotBlank @Size(max=1000) String note) {}
    @GetMapping("/users") public Object list(@RequestParam(required=false) String q,
        @RequestParam(required=false) AdminUserService.Status status,@RequestParam(required=false) Long universityId,
        @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size) {return users.list(q,status,universityId,page,size);}
    @GetMapping("/users/{id}") public Object detail(@PathVariable long id){return users.detail(id);}
    @PutMapping("/users/{id}/action") public Object action(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ActionBody body){return users.action(Long.parseLong(jwt.getSubject()),id,body.action(),body.reason());}
    @PutMapping("/users/{id}/role") public Object role(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody RoleBody body){return users.role(Long.parseLong(jwt.getSubject()),id,body.role());}
    @PutMapping("/users/{id}/note") public Object note(@PathVariable long id,@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody NoteBody body){return users.note(Long.parseLong(jwt.getSubject()),id,body.note());}
    @GetMapping("/logs") public Object logs(@RequestParam(required=false) Long actorId,@RequestParam(required=false) String action,
        @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int size){return audit.list(actorId,action,page,size);}
}
