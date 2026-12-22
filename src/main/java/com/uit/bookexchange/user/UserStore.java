package com.uit.bookexchange.user;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import com.uit.bookexchange.api.ApiException;

@Repository
public class UserStore {
    private final JdbcTemplate db;
    public UserStore(JdbcTemplate db) { this.db = db; }
    public record User(long id, String email, String password, String role, String status, long authVersion) {
        public User(long id,String email,String password,String role,String status){this(id,email,password,role,status,0);}
    }
    public record Profile(long userId, String email, String fullName, String studentCode,
        long universityId, String universityName, Long campusId, String phone, String avatar, BigDecimal trustScore,
        long reviewCount, String role, String status) {}
    private static final String JOIN = " FROM USERS u JOIN ROLES r ON r.role_id=u.role_id LEFT JOIN USER_AUTH_VERSIONS av ON av.user_id=u.user_id ";
    private User map(ResultSet r, int row) throws SQLException {
        return new User(r.getLong("user_id"), r.getString("email"), r.getString("password"), r.getString("role_name"), r.getString("status"), r.getLong("auth_version"));
    }
    public Optional<User> byEmail(String email) {
        return db.query("SELECT u.user_id,u.email,u.password,r.role_name,u.status,COALESCE(av.version,0) AS auth_version" + JOIN + "WHERE u.email=?", this::map, email).stream().findFirst();
    }
    public Optional<User> byId(long id) {
        return db.query("SELECT u.user_id,u.email,u.password,r.role_name,u.status,COALESCE(av.version,0) AS auth_version" + JOIN + "WHERE u.user_id=?", this::map, id).stream().findFirst();
    }
    public Profile profile(long id) {
        return db.query("SELECT u.*,r.role_name,s.university_name,(SELECT COUNT(*) FROM REVIEWS v WHERE v.reviewee_id=u.user_id) AS review_count"
                + JOIN + "LEFT JOIN UNIVERSITIES s ON s.university_id=u.university_id WHERE u.user_id=?",
            (r,n) -> new Profile(r.getLong("user_id"),r.getString("email"),r.getString("full_name"),r.getString("student_code"),
                r.getLong("university_id"),r.getString("university_name"),r.getObject("campus_id",Long.class),r.getString("phone"),r.getString("avatar"),
                r.getBigDecimal("trust_score"),r.getLong("review_count"),r.getString("role_name"),r.getString("status")),id)
            .stream().findFirst().orElseThrow(ApiException::unauthorized);
    }
    public void validateSchool(long university, Long campus) {
        if (db.queryForObject("SELECT COUNT(*) FROM UNIVERSITIES WHERE university_id=?", Long.class, university) != 1)
            throw ApiException.bad("Trường học không tồn tại.");
        if (campus != null && db.queryForObject("SELECT COUNT(*) FROM CAMPUSES WHERE campus_id=? AND university_id=?",Long.class,campus,university) != 1)
            throw ApiException.bad("Cơ sở không thuộc trường đã chọn.");
    }
}
