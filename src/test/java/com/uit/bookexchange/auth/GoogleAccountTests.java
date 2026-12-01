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
import com.uit.bookexchange.auth.AuthDtos.GoogleRegister;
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
        var service = new GoogleAccountService(db, users, tokens, google, mock(AuthService.class), new GoogleRegistrationTickets());
        var googleAccount = new GoogleIdentity.Account("google-subject", "an@example.test", "An", false);
        String idQuery = "SELECT user_id FROM USER_GOOGLE_ACCOUNTS WHERE google_subject=?";

        when(db.queryForList(idQuery, Long.class, "google-subject")).thenReturn(List.of());
        var existing = new UserStore.User(7, "an@example.test", "hash", "MEMBER", "ACTIVE");
        when(users.byEmail("an@example.test")).thenReturn(Optional.of(existing));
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
            () -> service.link(7, new GoogleIdentity.Account("another-subject", "other@example.test", "Other", false))).status);
        verify(tokens).issue(active);
    }

    @Test void registrationTicketIsOnlyForTheVerifiedGoogleAccount() {
        var db = mock(JdbcTemplate.class);
        var users = mock(UserStore.class);
        var tokens = mock(TokenService.class);
        var tickets = new GoogleRegistrationTickets();
        var account = new GoogleIdentity.Account("new-subject", "an@gmail.com", "Lý Thế An", true);
        var service = new GoogleAccountService(db, users, tokens, google, mock(AuthService.class), tickets);
        var offer = assertInstanceOf(GoogleRegistrationTickets.Offer.class, service.login(account));
        assertEquals("an@gmail.com", offer.email());
        assertEquals(account, tickets.read(offer.registrationToken()));
        verifyNoInteractions(tokens);
        tickets.finish(offer.registrationToken());
        assertEquals(HttpStatus.GONE, assertThrows(ApiException.class, () -> tickets.read(offer.registrationToken())).status);
    }

    @Test void googleRegistrationIssuesSessionOnlyWhenEmailHasBeenVerified() {
        var db = mock(JdbcTemplate.class);
        var users = mock(UserStore.class);
        var tokens = mock(TokenService.class);
        var auth = mock(AuthService.class);
        var service = new GoogleAccountService(db, users, tokens, google, auth, new GoogleRegistrationTickets());
        var input = new GoogleRegister("ticket", "Lý Thế An", "24520001", 1, 1, true);
        var gmail = new GoogleIdentity.Account("gmail-subject", "an@gmail.com", "An", true);
        var member = new UserStore.User(7, gmail.email(), "{GOOGLE_ONLY}", "MEMBER", "ACTIVE");
        var session = new TokenService.Token("unipass-test-token", "Bearer", 3600);
        when(auth.createGoogleMember(gmail, input)).thenReturn(member);
        when(tokens.issue(member)).thenReturn(session);
        assertEquals(session, service.register(gmail, input));
        verify(db).update("INSERT INTO USER_GOOGLE_ACCOUNTS(user_id,google_subject) VALUES(?,?)", 7L, gmail.subject());
        verify(auth, never()).requestOtp(gmail.email(), "VERIFY_EMAIL");
        when(users.byId(7L)).thenReturn(Optional.of(member));
        assertEquals(HttpStatus.CONFLICT, assertThrows(ApiException.class, () -> service.unlink(7L)).status);

        var external = new GoogleIdentity.Account("external-subject", "an@example.test", "An", false);
        var pending = new UserStore.User(8, external.email(), "{GOOGLE_ONLY}", "MEMBER", "PENDING_VERIFICATION");
        when(auth.createGoogleMember(external, input)).thenReturn(pending);
        assertEquals(new GoogleAccountService.Verification(external.email()), service.register(external, input));
        verify(auth).requestOtp(external.email(), "VERIFY_EMAIL");
        verify(tokens, never()).issue(pending);
    }
}
