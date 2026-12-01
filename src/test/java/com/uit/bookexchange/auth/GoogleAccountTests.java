package com.uit.bookexchange.auth;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;

import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.user.UserStore;

class GoogleAccountTests {
    private static final String CLIENT = "fixture.apps.googleusercontent.com";
    private final GoogleIdentity google = new GoogleIdentity(CLIENT);

    @Test void malformedCredentialConsumesItsChallenge() {
        String nonce = google.challenge().nonce();
        assertTrue(assertThrows(ApiException.class, () -> google.verify("invalid-token", nonce))
            .getMessage().contains("Không xác minh"));
        assertTrue(assertThrows(ApiException.class, () -> google.verify("invalid-token", nonce))
            .getMessage().contains("hết hạn"));
    }

    @Test void claimsMustMatchClientIssuerAndVerifiedEmail() {
        assertFalse(google.validateClaims(claims(CLIENT, "https://accounts.google.com", true, 90)).hasErrors());
        assertTrue(google.validateClaims(claims("other-client", "https://accounts.google.com", true, 90)).hasErrors());
        assertTrue(google.validateClaims(claims(CLIENT, "https://example.test", true, 90)).hasErrors());
        assertTrue(google.validateClaims(claims(CLIENT, "https://accounts.google.com", false, 90)).hasErrors());
        assertTrue(google.validateClaims(claims(CLIENT, "https://accounts.google.com", true, -90)).hasErrors());
    }

    private Jwt claims(String audience, String issuer, boolean emailVerified, long expiresIn) {
        Instant now = Instant.now();
        return Jwt.withTokenValue("fixture").header("alg", "RS256").issuer(issuer).subject("google-subject")
            .audience(List.of(audience)).issuedAt(now.minusSeconds(120)).expiresAt(now.plusSeconds(expiresIn))
            .claim("email", "an@example.test").claim("email_verified", emailVerified).build();
    }

    @Test void emailAloneDoesNotLinkAndLockedAccountsCannotSignIn() {
        var db = mock(JdbcTemplate.class);
        var users = mock(UserStore.class);
        var tokens = mock(TokenService.class);
        var service = new GoogleAccountService(db, users, tokens, google);
        var googleAccount = new GoogleIdentity.Account("google-subject", "an@example.test");
        String idQuery = "SELECT user_id FROM USER_GOOGLE_ACCOUNTS WHERE google_subject=?";

        when(db.queryForList(idQuery, Long.class, "google-subject")).thenReturn(List.of());
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ApiException.class, () -> service.login(googleAccount)).status);

        when(db.queryForList(idQuery, Long.class, "google-subject")).thenReturn(List.of(7L));
        when(db.queryForList(contains("google_subject=? FOR UPDATE"), eq(Long.class), eq(7L), eq("google-subject")))
            .thenReturn(List.of(7L));
        var locked = new UserStore.User(7, "an@example.test", "hash", "MEMBER", "LOCKED");
        when(users.byId(7)).thenReturn(Optional.of(locked));
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ApiException.class, () -> service.login(googleAccount)).status);
        verifyNoInteractions(tokens);

        var active = new UserStore.User(7, "an@example.test", "hash", "MEMBER", "ACTIVE");
        when(users.byId(7)).thenReturn(Optional.of(active));
        var session = new TokenService.Token("unipass-test-token", "Bearer", 3600);
        when(tokens.issue(active)).thenReturn(session);
        assertEquals(session, service.login(googleAccount));
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ApiException.class,
            () -> service.link(7, new GoogleIdentity.Account("another-subject", "other@example.test"))).status);
        verify(tokens).issue(active);
    }
}
