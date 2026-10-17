package com.uit.bookexchange.api;

import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Dữ liệu hỗ trợ phát triển, không tạo tài khoản hoặc thay dữ liệu người dùng. */
@Component @Profile("local") @Order(-20)
public class LocalSetup implements ApplicationRunner {
    public static final String SCHOOL = "Đại học Công nghệ Thông tin - ĐHQG TP.HCM";
    public static final String CAMPUS = "Cơ sở chính";
    private final JdbcTemplate db;
    public LocalSetup(JdbcTemplate db) { this.db = db; }
    @Override @Transactional
    public void run(ApplicationArguments args) {
        for (String role : new String[]{"MEMBER", "ADMIN"})
            db.update("INSERT INTO ROLES(role_name) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM ROLES WHERE role_name=?)", role, role);
        db.update("INSERT INTO UNIVERSITIES(university_name) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM UNIVERSITIES WHERE university_name=?)", SCHOOL, SCHOOL);
        long school = schoolId();
        for (String category : new String[]{"Sách và giáo trình", "Đồ dùng học tập"})
            db.update("INSERT INTO CATEGORIES(category_name) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM CATEGORIES WHERE category_name=? AND parent_id IS NULL)",category,category);
        db.update("INSERT INTO SUBJECTS(university_id,subject_code,subject_name) SELECT ?,'IT001','Nhập môn lập trình' WHERE NOT EXISTS (SELECT 1 FROM SUBJECTS WHERE university_id=? AND subject_code='IT001')",school,school);
        db.update("INSERT INTO CAMPUSES(university_id,campus_name,address) SELECT ?,?,? WHERE NOT EXISTS (SELECT 1 FROM CAMPUSES WHERE university_id=? AND campus_name=?)",
            school, CAMPUS, "Khu đô thị Đại học Quốc gia TP.HCM", school, CAMPUS);
    }
    public long schoolId() {
        return db.queryForObject("SELECT MIN(university_id) FROM UNIVERSITIES WHERE university_name=?", Long.class, SCHOOL);
    }
    public Map<String,Object> defaults(String email) {
        long school = schoolId();
        long campus = db.queryForObject("SELECT campus_id FROM CAMPUSES WHERE university_id=? AND campus_name=?", Long.class, school, CAMPUS);
        return Map.of("universityId", school, "campusId", campus, "email", email);
    }
}
