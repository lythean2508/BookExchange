package com.uit.bookexchange.auth;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.JwtException;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.auth.AuthDtos.*;
import com.uit.bookexchange.user.UserStore;
import com.uit.bookexchange.user.UserStore.User;

class AuthSecurityTests {
    static final String SECRET="test-only-secret-with-at-least-32-bytes";
    UserStore users; JdbcTemplate db; PasswordEncoder passwords; TokenService tokens; AuthService auth;
    @BeforeEach void setup() {
        users=mock(UserStore.class); db=mock(JdbcTemplate.class);
        var config=new SecurityConfig(); passwords=config.passwords();
        tokens=new TokenService(config.encoder(SECRET),SECRET,"bookexchange");
        auth=new AuthService(db,users,passwords,tokens,mock(JavaMailSender.class),SECRET,"test@example.com",new SchoolEmailPolicy("1=example.com"));
    }
    User active() { return new User(1,"an@example.com",passwords.encode("Password123!"),"MEMBER","ACTIVE"); }
    @Test void jwtRoundTrip() {
        var user=active(); when(users.byId(1)).thenReturn(Optional.of(user));
        var jwt=new SecurityConfig().decoder(SECRET,"bookexchange",users).decode(tokens.issue(user).accessToken());
        assertEquals("1",jwt.getSubject()); assertEquals("MEMBER",jwt.getClaimAsString("role"));
        assertFalse(jwt.getClaims().containsKey("password"));
    }
    @Test void changedPasswordInvalidatesJwt() {
        var old=active(); String token=tokens.issue(old).accessToken();
        when(users.byId(1)).thenReturn(Optional.of(active()));
        assertThrows(JwtException.class,() -> new SecurityConfig().decoder(SECRET,"bookexchange",users).decode(token));
    }
    @Test void lockedUserCannotUseJwt() {
        var user=active(); when(users.byId(1)).thenReturn(Optional.of(new User(1,user.email(),user.password(),"MEMBER","LOCKED")));
        assertThrows(JwtException.class,() -> new SecurityConfig().decoder(SECRET,"bookexchange",users).decode(tokens.issue(user).accessToken()));
    }
    @Test void wrongSigningKeyRejected() {
        var user=active(); when(users.byId(1)).thenReturn(Optional.of(user));
        assertThrows(JwtException.class,() -> new SecurityConfig().decoder(SECRET+"different","bookexchange",users).decode(tokens.issue(user).accessToken()));
    }
    @Test void wrongIssuerRejected() {
        var user=active(); when(users.byId(1)).thenReturn(Optional.of(user));
        assertThrows(JwtException.class,() -> new SecurityConfig().decoder(SECRET,"other-app",users).decode(tokens.issue(user).accessToken()));
    }
    @Test void pendingUserCannotLogin() {
        var user=active(); when(users.byEmail(user.email())).thenReturn(Optional.of(new User(1,user.email(),user.password(),"MEMBER","PENDING_VERIFICATION")));
        assertEquals(403,assertThrows(ApiException.class,() -> auth.login(new Login(user.email(),"Password123!"))).status.value());
    }
    @Test void incorrectPasswordRejected() {
        var user=active(); when(users.byEmail(user.email())).thenReturn(Optional.of(user));
        assertEquals(401,assertThrows(ApiException.class,() -> auth.login(new Login(user.email(),"wrong"))).status.value());
    }
    @Test void bcryptByteLimitEnforced() {
        assertThrows(ApiException.class,() -> Secrets.validatePassword("ế".repeat(25)));
        assertThrows(ApiException.class,() -> Secrets.validatePassword("short"));
        assertDoesNotThrow(() -> Secrets.validatePassword("Password123!"));
    }
    @Test void weakSecretRejected() { assertThrows(IllegalArgumentException.class,() -> Secrets.key("short")); }
    @Test void otpDigestBindsEmailAndPurpose() {
        assertNotEquals(Secrets.hmac(SECRET,"an@example.com|VERIFY_EMAIL|123456"),Secrets.hmac(SECRET,"an@example.com|RESET_PASSWORD|123456"));
    }
    @Test void verifyCorrectOtpActivatesUser() {
        String email="an@example.com";
        when(users.byEmail(email)).thenReturn(Optional.of(new User(1,email,"hash","MEMBER","PENDING_VERIFICATION")));
        when(db.queryForList("SELECT otp_code,expire_at FROM ACCOUNT_TOKENS WHERE email=? AND otp_type=? FOR UPDATE",email,"VERIFY_EMAIL"))
            .thenReturn(List.of(Map.of("otp_code",Secrets.hmac(SECRET,email+"|VERIFY_EMAIL|123456"),"expire_at",Timestamp.from(Instant.now().plusSeconds(600)))));
        assertTrue(auth.verify(new Verify(email,"123456")));
        verify(db).update("UPDATE USERS SET status='ACTIVE' WHERE email=?",email);
        verify(db).update("DELETE FROM ACCOUNT_TOKENS WHERE email=? AND otp_type=?",email,"VERIFY_EMAIL");
    }
    @Test void expiredOtpDoesNotActivateUser() {
        String email="an@example.com";
        when(users.byEmail(email)).thenReturn(Optional.of(new User(1,email,"hash","MEMBER","PENDING_VERIFICATION")));
        when(db.queryForList("SELECT otp_code,expire_at FROM ACCOUNT_TOKENS WHERE email=? AND otp_type=? FOR UPDATE",email,"VERIFY_EMAIL"))
            .thenReturn(List.of(Map.of("otp_code","hash","expire_at",Timestamp.from(Instant.now().minusSeconds(1)))));
        assertFalse(auth.verify(new Verify(email,"123456")));
        verify(db,never()).update("UPDATE USERS SET status='ACTIVE' WHERE email=?",email);
    }
}
