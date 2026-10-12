package com.uit.bookexchange.auth;

import java.io.IOException;
import java.time.Clock;
import java.util.HashMap;
import java.util.Map;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.web.filter.OncePerRequestFilter;

/** Giới hạn theo IP kết nối trực tiếp; không tin X-Forwarded-For từ client. */
public class AuthRateLimitFilter extends OncePerRequestFilter {
    private static final long WINDOW_SECONDS = 900;
    private static final int MAX_REQUESTS = 30;
    private static final int MAX_KEYS = 10_000;
    private final Clock clock;
    private final Map<String, Window> windows = new HashMap<>();
    private static class Window {
        final long expiresAt;
        int count;
        Window(long expiresAt) { this.expiresAt = expiresAt; }
    }
    public AuthRateLimitFilter() { this(Clock.systemUTC()); }
    AuthRateLimitFilter(Clock clock) { this.clock = clock; }
    // Đồng bộ cập nhật để các request đồng thời không vượt hạn mức.
    synchronized long retryAfter(String key) {
        long now = clock.instant().getEpochSecond();
        Window window = windows.get(key);
        if (window == null || window.expiresAt <= now) {
            windows.entrySet().removeIf(entry -> entry.getValue().expiresAt <= now);
            if (windows.size() >= MAX_KEYS) return WINDOW_SECONDS;
            window = new Window(now + WINDOW_SECONDS);
            windows.put(key, window);
        }
        if (window.count >= MAX_REQUESTS) return window.expiresAt - now;
        window.count++;
        return 0;
    }
    @Override protected boolean shouldNotFilter(HttpServletRequest request) {
        return !"POST".equals(request.getMethod()) ||
            !request.getServletPath().startsWith("/api/v1/auth/");
    }
    @Override protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
        FilterChain chain) throws ServletException, IOException {
        long retry = retryAfter(request.getRemoteAddr());
        if (retry == 0) { chain.doFilter(request, response); return; }
        response.setStatus(429);
        response.setHeader("Retry-After", Long.toString(retry));
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write("{\"message\":\"Quá nhiều yêu cầu xác thực. Vui lòng thử lại sau.\"}");
    }
}
