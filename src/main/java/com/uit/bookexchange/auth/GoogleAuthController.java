package com.uit.bookexchange.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
class GoogleAuthController {
    private final GoogleIdentity google;
    private final GoogleAccountService accounts;

    GoogleAuthController(GoogleIdentity google, GoogleAccountService accounts) {
        this.google = google;
        this.accounts = accounts;
    }

    record Credential(@NotBlank @Size(max = 8192) String credential,
                      @NotBlank @Size(max = 36) String nonce) {}

    @PostMapping("/api/v1/auth/google/challenge")
    ResponseEntity<GoogleIdentity.Challenge> challenge() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(google.challenge());
    }

    @PostMapping(value = "/api/v1/auth/google", consumes = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<TokenService.Token> login(@Valid @RequestBody Credential input) {
        var account = google.verify(input.credential(), input.nonce());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(accounts.login(account));
    }

    @GetMapping("/api/v1/me/google")
    GoogleAccountService.Status status(@AuthenticationPrincipal Jwt jwt) {
        return accounts.status(userId(jwt));
    }

    @PostMapping(value = "/api/v1/me/google", consumes = MediaType.APPLICATION_JSON_VALUE)
    GoogleAccountService.Status link(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Credential input) {
        return accounts.link(userId(jwt), google.verify(input.credential(), input.nonce()));
    }

    @DeleteMapping("/api/v1/me/google")
    GoogleAccountService.Status unlink(@AuthenticationPrincipal Jwt jwt) {
        return accounts.unlink(userId(jwt));
    }

    private long userId(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }
}
