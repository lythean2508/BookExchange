package com.uit.bookexchange.api;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class SchemaCheck {
    @Bean ApplicationRunner checkAuthSchema(JdbcTemplate db) {
        return args -> {
            // JDBC queries are not covered by Hibernate's entity validation.
            db.queryForList("SELECT user_id,role_id,university_id,campus_id,student_code,full_name,email,password,phone,avatar,trust_score,status FROM USERS WHERE 1=0");
            db.queryForList("SELECT role_id,role_name FROM ROLES WHERE 1=0");
            db.queryForList("SELECT university_id FROM UNIVERSITIES WHERE 1=0");
            db.queryForList("SELECT campus_id,university_id FROM CAMPUSES WHERE 1=0");
            db.queryForList("SELECT email,otp_type,otp_code,expire_at,created_at FROM ACCOUNT_TOKENS WHERE 1=0");
            db.queryForList("SELECT reviewee_id FROM REVIEWS WHERE 1=0");
            if (db.queryForObject("SELECT COUNT(*) FROM ROLES WHERE role_name IN ('MEMBER','ADMIN')",Long.class) != 2)
                throw new IllegalStateException("MySQL thiếu vai trò MEMBER/ADMIN. Hãy kiểm tra bước khởi tạo của ansql.sql.");
        };
    }
}
