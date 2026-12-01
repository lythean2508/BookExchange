package com.uit.bookexchange.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import com.uit.bookexchange.api.ApiException;

@Component
class GoogleRegistrationTickets {
    private static final Duration TTL = Duration.ofMinutes(10);
    private static final int MAX_TICKETS = 10_000;
    private final Map<String, Ticket> tickets = new HashMap<>();

    record Offer(String registrationToken, String email, String fullName) {}
    private record Ticket(GoogleIdentity.Account account, Instant expiresAt) {}

    synchronized Offer issue(GoogleIdentity.Account account) {
        Instant now = Instant.now();
        tickets.values().removeIf(ticket -> !ticket.expiresAt().isAfter(now));
        if (tickets.size() >= MAX_TICKETS) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Vui lòng thử đăng ký Google sau.");
        }
        String token = UUID.randomUUID().toString();
        tickets.put(token, new Ticket(account, now.plus(TTL)));
        return new Offer(token, account.email(), account.name());
    }

    synchronized GoogleIdentity.Account read(String token) {
        Ticket ticket = tickets.get(token);
        if (ticket == null || !ticket.expiresAt().isAfter(Instant.now())) {
            tickets.remove(token);
            throw new ApiException(HttpStatus.GONE, "Phiên đăng ký đã hết hạn. Vui lòng chọn lại tài khoản Google.");
        }
        return ticket.account();
    }

    synchronized void finish(String token) {
        tickets.remove(token);
    }
}
