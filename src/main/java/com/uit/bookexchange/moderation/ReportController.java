package com.uit.bookexchange.moderation;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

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

    @PostMapping(value="/api/v1/reports", consumes=MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Object report(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Create body) {
        return service.create(Long.parseLong(jwt.getSubject()), body);
    }

    @PostMapping(value="/api/v1/reports", consumes=MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Object reportWithImages(@AuthenticationPrincipal Jwt jwt, @Valid @ModelAttribute Create body,
        @RequestParam(value="files", required=false) List<MultipartFile> files) {
        return service.create(Long.parseLong(jwt.getSubject()), body, files);
    }

    @GetMapping("/api/v1/reports/{reportId}/images/{imageId}")
    public ResponseEntity<byte[]> evidence(@AuthenticationPrincipal Jwt jwt, @PathVariable long reportId,
        @PathVariable long imageId) {
        byte[] content = service.evidence(reportId, imageId, Long.parseLong(jwt.getSubject()),
            "ADMIN".equals(jwt.getClaimAsString("role")));
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG)
            .header("Cache-Control", "no-store")
            .header("X-Content-Type-Options", "nosniff")
            .header("Content-Disposition", "inline; filename=\"evidence.jpg\"").body(content);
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
