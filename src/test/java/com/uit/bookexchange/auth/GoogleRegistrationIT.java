package com.uit.bookexchange.auth;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.auth.AuthDtos.GoogleRegister;
import com.uit.bookexchange.auth.AuthDtos.Login;
import com.uit.bookexchange.auth.AuthDtos.Register;
import com.uit.bookexchange.auth.AuthDtos.Verify;
import com.uit.bookexchange.mail.OtpMailSender;
import com.uit.bookexchange.user.UserStore;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = "server.address=127.0.0.1")
@EnabledIfEnvironmentVariable(named = "BOOKEXCHANGE_GOOGLE_TEST_DB",
    matches = "jdbc:postgresql://127\\.0\\.0\\.1:15432/bookexchange_test_[a-f0-9]{12}\\?currentSchema=bookexchange")
class GoogleRegistrationIT {
    private static final String JWT_SECRET = UUID.randomUUID().toString();
    private static final String OTP_SECRET = UUID.randomUUID().toString();

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry props) {
        props.add("spring.datasource.url", () -> System.getenv("BOOKEXCHANGE_GOOGLE_TEST_DB"));
        props.add("spring.datasource.username", () -> "postgres");
        props.add("spring.datasource.password", () -> "");
        props.add("app.jwt.secret", () -> JWT_SECRET);
        props.add("app.otp.secret", () -> OTP_SECRET);
        props.add("app.registration.allow-personal-email", () -> "true");
        props.add("app.google.client-id", () -> "");
        props.add("app.maps.geoapify-api-key", () -> "");
        props.add("app.storage.directory", () -> "./target/google-signup-qa-uploads");
    }

    @Autowired GoogleAccountService accounts;
    @Autowired GoogleAuthController controller;
    @Autowired UserStore users;
    @Autowired AuthService auth;
    @Autowired JwtDecoder decoder;
    @Autowired JdbcTemplate db;
    @MockitoBean OtpMailSender mail;

    @Test
    void gmailCreatesMemberAndReturnsUsableSessionWithoutPasswordOrOtp() {
        var identity = new GoogleIdentity.Account("it-gmail-subject", "signup@gmail.com", "Sinh viên Google", true);
        var offer = assertInstanceOf(GoogleRegistrationTickets.Offer.class, accounts.login(identity));
        var input = new GoogleRegister(offer.registrationToken(), "Sinh viên Google", "GOOGLE01", 1, 1, true);
        var response = controller.register(input);
        var token = assertInstanceOf(TokenService.Token.class, response.getBody());
        var saved = users.byEmail(identity.email()).orElseThrow();
        assertEquals(201, response.getStatusCode().value());
        assertEquals("ACTIVE", saved.status());
        assertEquals("MEMBER", saved.role());
        assertEquals(Long.toString(saved.id()), decoder.decode(token.accessToken()).getSubject());
        assertEquals("GOOGLE01", users.profile(saved.id()).studentCode());
        assertInstanceOf(TokenService.Token.class, accounts.login(identity));
        assertEquals(HttpStatus.GONE, assertThrows(ApiException.class, () -> controller.register(input)).status);
        assertThrows(ApiException.class, () -> auth.login(new Login(identity.email(), "{GOOGLE_ONLY}")));
        verifyNoInteractions(mail);

        var second = new GoogleIdentity.Account("it-duplicate-subject", "duplicate@gmail.com", "Khác", true);
        var duplicate = assertInstanceOf(GoogleRegistrationTickets.Offer.class, accounts.login(second));
        var duplicateInput = new GoogleRegister(duplicate.registrationToken(), "Sinh viên mới", "GOOGLE01", 1, 1, true);
        assertEquals(HttpStatus.CONFLICT, assertThrows(ApiException.class, () -> controller.register(duplicateInput)).status);
        assertTrue(users.byEmail(second.email()).isEmpty());
        assertEquals(0L, db.queryForObject("SELECT COUNT(*) FROM USER_GOOGLE_ACCOUNTS WHERE google_subject=?",
            Long.class, second.subject()));
    }

    @Test
    void nonGoogleMailboxMustPassOtpBeforeGoogleIssuesASession() {
        var identity = new GoogleIdentity.Account("it-external-subject", "external@example.test", "Sinh viên mới", false);
        var offer = assertInstanceOf(GoogleRegistrationTickets.Offer.class, accounts.login(identity));
        var input = new GoogleRegister(offer.registrationToken(), "Sinh viên mới", "GOOGLE02", 1, 1, true);
        var pending = new GoogleAccountService.Verification(identity.email());
        assertEquals(pending, controller.register(input).getBody());
        assertEquals(pending, accounts.login(identity));
        assertEquals("PENDING_VERIFICATION", users.byEmail(identity.email()).orElseThrow().status());

        var text = org.mockito.ArgumentCaptor.forClass(String.class);
        verify(mail).send(eq(identity.email()), anyString(), text.capture());
        var otp = java.util.regex.Pattern.compile("\\b[0-9]{6}\\b").matcher(text.getValue());
        assertTrue(otp.find());
        assertTrue(auth.verify(new Verify(identity.email(), otp.group())));
        var token = assertInstanceOf(TokenService.Token.class, accounts.login(identity));
        assertEquals("MEMBER", decoder.decode(token.accessToken()).getClaimAsString("role"));
    }

    @Test
    void passwordRegistrationRemainsAvailableAndGoogleDoesNotAutoLinkIt() {
        var email = "existing@gmail.com";
        var password = "TestPassword123!";
        auth.register(new Register(email, password, "Tài khoản có sẵn", "GOOGLE03", 1, 1L));
        var text = org.mockito.ArgumentCaptor.forClass(String.class);
        verify(mail).send(eq(email), anyString(), text.capture());
        var otp = java.util.regex.Pattern.compile("\\b[0-9]{6}\\b").matcher(text.getValue());
        assertTrue(otp.find());
        assertTrue(auth.verify(new Verify(email, otp.group())));
        assertNotNull(auth.login(new Login(email, password)).accessToken());
        var google = new GoogleIdentity.Account("it-existing-subject", email, "Tài khoản có sẵn", true);
        assertEquals(HttpStatus.FORBIDDEN, assertThrows(ApiException.class, () -> accounts.login(google)).status);
        var user = users.byEmail(email).orElseThrow();
        assertTrue(accounts.link(user.id(), google).linked());
        assertInstanceOf(TokenService.Token.class, accounts.login(google));
    }
}
