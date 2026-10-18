package com.uit.bookexchange.mail;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.client.RestClient;
import com.uit.bookexchange.api.ApiException;

@Configuration
public class MailConfiguration {
    @Bean OtpMailSender otpMailSender(JavaMailSender smtp,
        @Value("${app.mail.provider:SMTP}") String provider,
        @Value("${app.mail.from}") String from,
        @Value("${app.mail.sender-name:BookExchange}") String senderName,
        @Value("${app.mail.brevo-api-key:}") String apiKey) {
        return switch (provider.trim().toUpperCase(Locale.ROOT)) {
            case "SMTP" -> (recipient,subject,text) -> {
                var message=new SimpleMailMessage(); message.setFrom(from); message.setTo(recipient);
                message.setSubject(subject); message.setText(text);
                try { smtp.send(message); }
                catch (MailException e) {
                    throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                        "Không thể gửi email. Kiểm tra cấu hình SMTP rồi thử lại.");
                }
            };
            case "BREVO" -> {
                var http=HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5))
                    .followRedirects(HttpClient.Redirect.NEVER).build();
                var factory=new JdkClientHttpRequestFactory(http);
                factory.setReadTimeout(Duration.ofSeconds(10));
                yield new BrevoMailSender(RestClient.builder().requestFactory(factory).build(),apiKey,from,senderName);
            }
            default -> throw new IllegalArgumentException("MAIL_PROVIDER chỉ nhận SMTP hoặc BREVO.");
        };
    }
}
