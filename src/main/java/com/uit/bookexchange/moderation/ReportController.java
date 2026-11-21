package com.uit.bookexchange.moderation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class ReportController {
    public enum TargetType { ITEM, USER }
    public enum Reason { SPAM, FRAUD, NO_SHOW, COPYRIGHT, INAPPROPRIATE, OTHER }
    public enum Status { OPEN, IN_REVIEW, RESOLVED, DISMISSED }
    public enum Decision { IN_REVIEW, RESOLVED, DISMISSED }
    public record Create(@NotNull TargetType targetType, @NotNull @Positive Long targetId,
        @NotNull Reason reason, @NotBlank @Size(max=2000) String description) {
        public Create {
            description = com.uit.bookexchange.api.InputText.clean(description);
        }
    }
    public record Moderate(@NotNull Decision status, @Size(max=1000) String adminNote) {
        public Moderate {
            adminNote = com.uit.bookexchange.api.InputText.clean(adminNote);
        }
    }

    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    @PostMapping("/api/v1/reports")
    @ResponseStatus(HttpStatus.CREATED)
    public Object report(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Create body) {
        return service.create(Long.parseLong(jwt.getSubject()), body);
    }

    @GetMapping("/api/v1/me/reports")
    public Object mine(@AuthenticationPrincipal Jwt jwt, @RequestParam(required=false) Status status,
        @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.list(Long.parseLong(jwt.getSubject()), status, null, page, size);
    }

    @GetMapping("/api/v1/admin/reports")
    public Object queue(@RequestParam(required=false) Status status, @RequestParam(required=false) TargetType targetType,
        @RequestParam(defaultValue="0") int page, @RequestParam(defaultValue="20") int size) {
        return service.list(null, status, targetType, page, size);
    }

    @PutMapping("/api/v1/admin/reports/{reportId}/moderation")
    public Object moderate(@PathVariable long reportId, @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Moderate body) {
        return service.moderate(reportId, Long.parseLong(jwt.getSubject()), body);
    }
}
