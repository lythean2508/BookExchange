package com.uit.bookexchange.user;

import java.util.Map;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import com.uit.bookexchange.auth.AuthService;
import com.uit.bookexchange.auth.AuthDtos.ChangePassword;

@RestController
@RequestMapping("/api/v1/me")
public class ProfileController {
    private final UserStore users;
    private final JdbcTemplate db;
    private final AuthService auth;
    public ProfileController(UserStore users,JdbcTemplate db,AuthService auth) { this.users=users; this.db=db; this.auth=auth; }
    public record Update(@NotBlank @Size(max=100) String fullName,
        @Pattern(regexp="[+0-9() .-]{5,20}") String phone,
        @Pattern(regexp="https?://[^\\s]+") @Size(max=1000) String avatar,
        @Positive Long campusId) {
        public Update {
            fullName = com.uit.bookexchange.api.InputText.clean(fullName);
            phone = com.uit.bookexchange.api.InputText.clean(phone);
            avatar = com.uit.bookexchange.api.InputText.clean(avatar);
        }
    }
    private long id(Jwt jwt) { return Long.parseLong(jwt.getSubject()); }
    @GetMapping public Object me(@AuthenticationPrincipal Jwt jwt) { return users.profile(id(jwt)); }
    @PutMapping @Transactional
    public Object update(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody Update r) {
        var p=users.profile(id(jwt)); users.validateSchool(p.universityId(),r.campusId());
        // Tải ảnh lên và xóa ảnh quản lý bằng endpoint avatar riêng.
        db.update("""
            UPDATE USERS SET full_name=?,phone=?,
                avatar=CASE WHEN avatar LIKE '/api/v1/users/%/avatar/%' THEN avatar ELSE ? END,
                campus_id=? WHERE user_id=?
            """,r.fullName().trim(),r.phone(),r.avatar(),r.campusId(),id(jwt));
        return users.profile(id(jwt));
    }
    @PostMapping("/change-password")
    public Object password(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ChangePassword r) {
        auth.changePassword(id(jwt),r); return Map.of("message","Đã đổi mật khẩu. Hãy đăng nhập lại.");
    }
    @GetMapping("/reputation")
    public Object reputation(@AuthenticationPrincipal Jwt jwt) {
        var p=users.profile(id(jwt)); return Map.of("trustScore",p.trustScore(),"reviewCount",p.reviewCount());
    }
}
