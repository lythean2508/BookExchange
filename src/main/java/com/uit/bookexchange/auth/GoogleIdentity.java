package com.uit.bookexchange.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import com.uit.bookexchange.api.ApiException;

@Component
class GoogleIdentity {
    private static final Duration CHALLENGE_TTL = Duration.ofMinutes(10);
    private static final int MAX_CHALLENGES = 10_000;
    private final String clientId;
    private final JwtDecoder decoder;
    private final Map<String, Instant> challenges = new HashMap<>();

    GoogleIdentity(@Value("${app.google.client-id:}") String clientId) {
        this.clientId = clientId.trim();
        if (enabled() && !this.clientId.matches("[a-zA-Z0-9-]+\\.apps\\.googleusercontent\\.com")) {
            throw new IllegalArgumentException("GOOGLE_CLIENT_ID cần là OAuth client ID của Google.");
        }
        this.decoder = enabled() ? googleDecoder() : null;
    }

    private JwtDecoder googleDecoder() {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(4));
        factory.setReadTimeout(Duration.ofSeconds(5));
        var google = NimbusJwtDecoder.withJwkSetUri("https://www.googleapis.com/oauth2/v3/certs")
            .jwsAlgorithm(SignatureAlgorithm.RS256)
            .restOperations(new RestTemplate(factory)).build();
        google.setJwtValidator(JwtValidators.createDefaultWithValidators(this::validateClaims));
        return google;
    }

    OAuth2TokenValidatorResult validateClaims(Jwt jwt) {
        String issuer = jwt.getClaimAsString("iss");
        String azp = jwt.getClaimAsString("azp");
        String email = jwt.getClaimAsString("email");
        if (("https://accounts.google.com".equals(issuer) || "accounts.google.com".equals(issuer))
            && jwt.getAudience() != null && jwt.getAudience().equals(java.util.List.of(clientId))
            && (azp == null || clientId.equals(azp))
            && jwt.getExpiresAt() != null && jwt.getExpiresAt().isAfter(Instant.now())
            && jwt.getSubject() != null && !jwt.getSubject().isBlank() && jwt.getSubject().length() <= 255
            && email != null && email.length() <= 254 && email.matches("[^@\\s]+@[^@\\s]+")
            && Boolean.TRUE.equals(jwt.getClaimAsBoolean("email_verified"))) {
            return OAuth2TokenValidatorResult.success();
        }
        return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token"));
    }

    boolean enabled() {
        return !clientId.isEmpty();
    }

    record Challenge(String clientId, String nonce) {}
    record Account(String subject, String email, String name, boolean googleManagedEmail) {}

    static Account accountFrom(Jwt jwt) {
        String email = AuthService.email(jwt.getClaimAsString("email"));
        String domain = jwt.getClaimAsString("hd");
        boolean managed = email.endsWith("@gmail.com") || (domain != null && !domain.isBlank());
        String name = jwt.getClaimAsString("name");
        return new Account(jwt.getSubject(), email, name == null || name.length() > 100 ? "" : name, managed);
    }

    synchronized Challenge challenge() {
        if (!enabled()) return new Challenge(null, null);

        Instant now = Instant.now();
        challenges.values().removeIf(expiry -> !expiry.isAfter(now));
        if (challenges.size() >= MAX_CHALLENGES) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Vui lòng thử đăng nhập Google sau.");
        }
        String nonce = UUID.randomUUID().toString();
        challenges.put(nonce, now.plus(CHALLENGE_TTL));
        return new Challenge(clientId, nonce);
    }

    Account verify(String credential, String nonce) {
        if (!enabled()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Đăng nhập Google chưa được cấu hình.");
        }
        synchronized (this) {
            Instant expiry = challenges.remove(nonce);
            if (expiry == null || !expiry.isAfter(Instant.now())) {
                throw ApiException.bad("Phiên xác thực Google đã hết hạn. Vui lòng thử lại.");
            }
        }

        Jwt jwt;
        try {
            jwt = decoder.decode(credential);
        } catch (JwtException | IllegalArgumentException ex) {
            throw ApiException.bad("Không xác minh được tài khoản Google. Vui lòng thử lại.");
        }
        if (!Secrets.same(nonce, jwt.getClaimAsString("nonce"))) {
            throw ApiException.bad("Phiên xác thực Google không hợp lệ.");
        }
        return accountFrom(jwt);
    }
}
