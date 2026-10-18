package com.uit.bookexchange.mail;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import com.uit.bookexchange.api.ApiException;

public final class BrevoMailSender implements OtpMailSender {
    public static final String ENDPOINT = "https://api.brevo.com/v3/smtp/email";
    private final RestClient client;
    private final String apiKey;
    private final String from;
    private final String senderName;

    public BrevoMailSender(RestClient client, String apiKey, String from, String senderName) {
        this.client=client; this.apiKey=apiKey.trim(); this.from=from.trim(); this.senderName=senderName;
    }
    @Override public void send(String recipient, String subject, String text) {
        if (apiKey.isBlank() || from.isBlank() || from.endsWith(".local"))
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                "Chưa cấu hình gửi OTP. Cần BREVO_API_KEY và MAIL_FROM đã xác minh trên Brevo.");
        try {
            var response=client.post().uri(ENDPOINT)
                .header("api-key",apiKey).contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.APPLICATION_JSON)
                .body(Map.of("sender",Map.of("name",senderName,"email",from),
                    "to",List.of(Map.of("email",recipient)),"subject",subject,"textContent",text))
                .retrieve().toBodilessEntity();
            if (response.getStatusCode().value()!=201) throw unavailable();
        } catch (RestClientException e) {
            // Provider responses may contain addresses, OTPs or credentials. Never expose them.
            throw unavailable();
        }
    }
    private static ApiException unavailable() {
        return new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
            "Không thể gửi OTP. Vui lòng thử lại sau hoặc liên hệ quản trị viên kiểm tra dịch vụ mail.");
    }
}
