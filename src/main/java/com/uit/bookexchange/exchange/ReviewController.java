package com.uit.bookexchange.exchange;

import java.math.BigDecimal;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class ReviewController {
    private final ReviewService service;

    public ReviewController(ReviewService service) {
        this.service = service;
    }

    public record Create(@NotNull @Min(1) @Max(5) @Digits(integer=1, fraction=0) BigDecimal rating,
        @Size(max=1000) String comment) {
        public Create {
            comment = com.uit.bookexchange.api.InputText.clean(comment);
        }
    }

    @PostMapping("/api/v1/exchange-requests/{requestId}/reviews")
    @ResponseStatus(HttpStatus.CREATED)
    public Object create(@PathVariable long requestId, @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Create body) {
        return service.create(requestId, Long.parseLong(jwt.getSubject()), body.rating().intValueExact(), body.comment());
    }

    @GetMapping("/api/v1/users/{userId}/reviews")
    public Object received(@PathVariable long userId, @RequestParam(defaultValue="0") int page,
        @RequestParam(defaultValue="20") int size) {
        return service.received(userId, page, size);
    }
}
