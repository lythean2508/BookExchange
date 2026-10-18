package com.uit.bookexchange.mail;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;
import java.net.SocketTimeoutException;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.*;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;
import com.uit.bookexchange.api.ApiException;

class MailSenderTests {
    private static final String KEY="test-only-brevo-key";
    private final RestClient.Builder builder=RestClient.builder();
    private final MockRestServiceServer server=MockRestServiceServer.bindTo(builder).build();
    private BrevoMailSender brevo(String key) {
        return new BrevoMailSender(builder.build(),key,"sender@example.com","BookExchange");
    }
    @Test void sendsOtpUsingHttpsWithRequiredHeadersAndJson() {
        server.expect(requestTo(BrevoMailSender.ENDPOINT)).andExpect(method(HttpMethod.POST))
            .andExpect(header("api-key",KEY)).andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(content().json("""
                {"sender":{"name":"BookExchange","email":"sender@example.com"},
                 "to":[{"email":"an@example.com"}],"subject":"Xác minh email","textContent":"OTP 123456"}
                """))
            .andRespond(withStatus(HttpStatus.CREATED).body("{\"messageId\":\"test-id\"}").contentType(MediaType.APPLICATION_JSON));
        assertDoesNotThrow(() -> brevo(KEY).send("an@example.com","Xác minh email","OTP 123456"));
        server.verify();
    }
    @Test void providerErrorsDoNotExposeResponseSecretsOrOtp() {
        server.expect(requestTo(BrevoMailSender.ENDPOINT))
            .andRespond(withStatus(HttpStatus.UNAUTHORIZED).body(KEY+" 123456"));
        var error=assertThrows(ApiException.class,() -> brevo(KEY).send("an@example.com","OTP","123456"));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE,error.status);
        assertFalse(error.getMessage().contains(KEY)); assertFalse(error.getMessage().contains("123456"));
        server.verify();
    }
    @Test void timeoutFailsWithoutAutomaticallyResendingOtp() {
        server.expect(requestTo(BrevoMailSender.ENDPOINT)).andRespond(request -> {
            throw new SocketTimeoutException("test timeout");
        });
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE,
            assertThrows(ApiException.class,() -> brevo(KEY).send("an@example.com","OTP","123456")).status);
        server.verify();
    }
    @Test void missingConfigurationFailsBeforeAnyNetworkRequest() {
        assertThrows(ApiException.class,() -> brevo("").send("an@example.com","OTP","123456"));
        assertThrows(ApiException.class,() -> new BrevoMailSender(builder.build(),KEY,"noreply@bookexchange.local","BookExchange")
            .send("an@example.com","OTP","123456"));
        server.verify();
    }
    @Test void unexpectedSuccessfulStatusIsNotTreatedAsAnAcceptedEmail() {
        server.expect(requestTo(BrevoMailSender.ENDPOINT)).andRespond(withSuccess());
        assertThrows(ApiException.class,() -> brevo(KEY).send("an@example.com","OTP","123456"));
        server.verify();
    }
    @Test void localSmtpDeliveryAndFailureStillWork() {
        var smtp=mock(JavaMailSender.class);
        var sender=new MailConfiguration().otpMailSender(smtp,"SMTP","sender@example.com","BookExchange","");
        sender.send("an@example.com","OTP","123456");
        var message=ArgumentCaptor.forClass(SimpleMailMessage.class);
        verify(smtp).send(message.capture());
        assertArrayEquals(new String[]{"an@example.com"},message.getValue().getTo());
        assertEquals("123456",message.getValue().getText());
        doThrow(new MailSendException("private error")).when(smtp).send(any(SimpleMailMessage.class));
        assertEquals(HttpStatus.SERVICE_UNAVAILABLE,
            assertThrows(ApiException.class,() -> sender.send("an@example.com","OTP","123456")).status);
    }
}
