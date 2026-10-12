package com.uit.bookexchange.auth;

import java.security.SecureRandom;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.*;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.user.UserStore;
import com.uit.bookexchange.auth.AuthDtos.*;

@Service
public class AuthService {
    private final JdbcTemplate db;
    private final UserStore users;
    private final PasswordEncoder passwords;
    private final TokenService tokens;
    private final JavaMailSender mail;
    private final String otpSecret;
    private final String from;
    private final SchoolEmailPolicy emailPolicy;
    private final SecureRandom random=new SecureRandom();
    public AuthService(JdbcTemplate db, UserStore users, PasswordEncoder passwords, TokenService tokens,
        JavaMailSender mail, @Value("${app.otp.secret}") String otpSecret, @Value("${app.mail.from}") String from,
        SchoolEmailPolicy emailPolicy) {
        this.db=db; this.users=users; this.passwords=passwords; this.tokens=tokens; this.mail=mail;
        Secrets.key(otpSecret); this.otpSecret=otpSecret; this.from=from;
        this.emailPolicy=emailPolicy;
    }
    public static String email(String input) { return input.trim().toLowerCase(Locale.ROOT); }
    @Transactional
    public void register(Register r) {
        Secrets.validatePassword(r.password()); users.validateSchool(r.universityId(),r.campusId());
        String email=email(r.email());
        emailPolicy.validate(r.universityId(),email);
        if (users.byEmail(email).isPresent()) throw new ApiException(HttpStatus.CONFLICT,"Email đã được sử dụng.");
        var roles=db.queryForList("SELECT role_id FROM ROLES WHERE role_name='MEMBER'",Long.class);
        if (roles.isEmpty()) throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"Chưa khởi tạo vai trò MEMBER trong MySQL.");
        db.update("INSERT INTO USERS(role_id,university_id,campus_id,student_code,full_name,email,password,status) VALUES(?,?,?,?,?,?,?,'PENDING_VERIFICATION')",
            roles.getFirst(),r.universityId(),r.campusId(),r.studentCode().trim(),r.fullName().trim(),email,passwords.encode(r.password()));
        issueOtp(email,"VERIFY_EMAIL");
    }
    public TokenService.Token login(Login r) {
        var user=users.byEmail(email(r.email())).orElseThrow(ApiException::unauthorized);
        if (!passwords.matches(r.password(),user.password())) throw ApiException.unauthorized();
        if (!"ACTIVE".equals(user.status())) throw new ApiException(HttpStatus.FORBIDDEN,"Tài khoản chưa xác minh hoặc đã bị khóa.");
        return tokens.issue(user);
    }
    @Transactional
    public void requestOtp(String input, String type) {
        String email=email(input);
        lockUser(email);
        var user=users.byEmail(email);
        if (user.isEmpty()) return;
        if ("VERIFY_EMAIL".equals(type) && !"PENDING_VERIFICATION".equals(user.get().status())) return;
        if ("RESET_PASSWORD".equals(type) && !"ACTIVE".equals(user.get().status())) return;
        issueOtp(email,type);
    }
    private void lockUser(String email) { db.queryForList("SELECT user_id FROM USERS WHERE email=? FOR UPDATE",Long.class,email); }
    private String hash(String email,String type,String otp) { return Secrets.hmac(otpSecret,email+"|"+type+"|"+otp); }
    private void issueOtp(String email,String type) {
        var recent=db.queryForList("SELECT created_at FROM ACCOUNT_TOKENS WHERE email=? AND otp_type=?",Timestamp.class,email,type);
        if (!recent.isEmpty() && recent.getFirst().toInstant().isAfter(Instant.now().minusSeconds(60))) return;
        String code=String.format(Locale.ROOT,"%06d",random.nextInt(1_000_000));
        Instant now=Instant.now();
        db.update("INSERT INTO ACCOUNT_TOKENS(email,otp_code,otp_type,expire_at,created_at) VALUES(?,?,?,?,?) ON DUPLICATE KEY UPDATE otp_code=VALUES(otp_code),expire_at=VALUES(expire_at),created_at=VALUES(created_at)",
            email,hash(email,type,code),type,Timestamp.from(now.plusSeconds(600)),Timestamp.from(now));
        var message=new SimpleMailMessage(); message.setFrom(from); message.setTo(email);
        message.setSubject("BookExchange - "+("VERIFY_EMAIL".equals(type)?"Xác minh email":"Đặt lại mật khẩu"));
        message.setText("Mã xác nhận của bạn: "+code+"\nCó hiệu lực 10 phút. Mã sẽ bị vô hiệu hóa nếu nhập sai. Không chia sẻ mã này.");
        try { mail.send(message); }
        catch (MailException e) { throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"Không thể gửi email. Kiểm tra cấu hình SMTP rồi thử lại."); }
    }
    // Keep the row on a wrong attempt so its resend cooldown cannot be bypassed.
    private boolean consume(String email,String type,String code) {
        var rows=db.queryForList("SELECT otp_code,expire_at FROM ACCOUNT_TOKENS WHERE email=? AND otp_type=? FOR UPDATE",email,type);
        if (rows.isEmpty()) return false;
        var row=rows.getFirst();
        if (!((Timestamp)row.get("expire_at")).toInstant().isAfter(Instant.now())) return false;
        if (!Secrets.same((String)row.get("otp_code"),hash(email,type,code))) {
            db.update("UPDATE ACCOUNT_TOKENS SET otp_code=? WHERE email=? AND otp_type=?",
                Secrets.hmac(otpSecret,java.util.UUID.randomUUID().toString()),email,type);
            return false;
        }
        db.update("DELETE FROM ACCOUNT_TOKENS WHERE email=? AND otp_type=?",email,type);
        return true;
    }
    @Transactional
    public boolean verify(Verify r) {
        String email=email(r.email()); lockUser(email);
        var user=users.byEmail(email);
        if (user.isEmpty() || !"PENDING_VERIFICATION".equals(user.get().status())) return false;
        if (!consume(email,"VERIFY_EMAIL",r.otp())) return false;
        db.update("UPDATE USERS SET status='ACTIVE' WHERE email=?",email); return true;
    }
    @Transactional
    public boolean reset(Reset r) {
        Secrets.validatePassword(r.newPassword());
        String email=email(r.email()); lockUser(email);
        var user=users.byEmail(email);
        if (user.isEmpty() || !"ACTIVE".equals(user.get().status())) return false;
        if (!consume(email,"RESET_PASSWORD",r.otp())) return false;
        db.update("UPDATE USERS SET password=? WHERE email=?",passwords.encode(r.newPassword()),email); return true;
    }
    @Transactional
    public void changePassword(long id, ChangePassword r) {
        Secrets.validatePassword(r.newPassword());
        db.queryForList("SELECT user_id FROM USERS WHERE user_id=? FOR UPDATE",Long.class,id);
        var user=users.byId(id).orElseThrow(ApiException::unauthorized);
        if (!passwords.matches(r.currentPassword(),user.password())) throw ApiException.unauthorized();
        db.update("UPDATE USERS SET password=? WHERE user_id=?",passwords.encode(r.newPassword()),id);
        db.update("DELETE FROM ACCOUNT_TOKENS WHERE email=? AND otp_type='RESET_PASSWORD'",user.email());
    }
}
