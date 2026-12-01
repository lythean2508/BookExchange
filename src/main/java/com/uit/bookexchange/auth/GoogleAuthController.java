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
import com.uit.bookexchange.auth.AuthDtos.GoogleRegister;

@RestController
class GoogleAuthController {
    private final GoogleIdentity google;
    private final GoogleAccountService accounts;
    private final GoogleRegistrationTickets registrations;

    GoogleAuthController(GoogleIdentity google, GoogleAccountService accounts, GoogleRegistrationTickets registrations) {
        this.google = google;
        this.accounts = accounts;
        this.registrations = registrations;
    }

    record Credential(@NotBlank @Size(max = 8192) String credential,
                      @NotBlank @Size(max = 36) String nonce) {}

    @PostMapping("/api/v1/auth/google/challenge")
    ResponseEntity<GoogleIdentity.Challenge> challenge() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(google.challenge());
    }

    @PostMapping(value = "/api/v1/auth/google", consumes = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<Object> login(@Valid @RequestBody Credential input) {
        var account = google.verify(input.credential(), input.nonce());
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(accounts.login(account));
    }

    @PostMapping(value = "/api/v1/auth/google/register", consumes = MediaType.APPLICATION_JSON_VALUE)
    ResponseEntity<Object> register(@Valid @RequestBody GoogleRegister input) {
        var account = registrations.read(input.registrationToken());
        Object result = accounts.register(account, input);
        registrations.finish(input.registrationToken());
        return ResponseEntity.status(201).cacheControl(CacheControl.noStore()).body(result);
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
