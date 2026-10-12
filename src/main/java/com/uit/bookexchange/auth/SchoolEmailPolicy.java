package com.uit.bookexchange.auth;

import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import com.uit.bookexchange.api.ApiException;

/** Cấu hình: universityId=domain1,domain2;universityId=domain3. */
@Component
public class SchoolEmailPolicy {
    @org.springframework.beans.factory.annotation.Autowired
    private org.springframework.core.env.Environment environment;
    private final Map<Long, Set<String>> domains = new HashMap<>();
    public SchoolEmailPolicy(@Value("${app.student-email-domains:}") String configuration) {
        if (configuration.isBlank()) return;
        for (String entry : configuration.split(";")) {
            String[] parts = entry.trim().split("=", -1);
            if (parts.length != 2) throw new IllegalArgumentException("Sai định dạng STUDENT_EMAIL_DOMAINS.");
            long id = Long.parseLong(parts[0].trim());
            Set<String> allowed = new HashSet<>();
            for (String domain : parts[1].split(",", -1)) {
                domain = domain.trim().toLowerCase(Locale.ROOT);
                if (!domain.matches("[a-z0-9]+(?:[a-z0-9.-]*[a-z0-9])?\\.[a-z]{2,}"))
                    throw new IllegalArgumentException("Tên miền email không hợp lệ.");
                allowed.add(domain);
            }
            if (id <= 0 || domains.putIfAbsent(id, Set.copyOf(allowed)) != null)
                throw new IllegalArgumentException("ID trường phải dương và không được lặp.");
        }
    }
    public void validate(long universityId, String email) {
        String normalized = AuthService.email(email);
        // Ngoại lệ chỉ hoạt động khi có profile local; production luôn dùng email trường.
        if (environment != null && environment.matchesProfiles("local")
            && environment.getProperty("app.dev.allow-gmail", Boolean.class, false)
            && normalized.endsWith("@gmail.com")) return;
        Set<String> allowed = domains.get(universityId);
        if (allowed == null) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
            "Trường chưa được cấu hình tên miền email sinh viên.");
        int separator = normalized.lastIndexOf('@');
        if (separator <= 0 || !allowed.contains(normalized.substring(separator + 1)))
            throw ApiException.bad("Email phải thuộc tên miền sinh viên của trường đã chọn.");
    }
}
