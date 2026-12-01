package com.uit.bookexchange.auth;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.auth.AuthDtos.GoogleRegister;
import com.uit.bookexchange.user.UserStore;

@Service
class GoogleAccountService {
    private final JdbcTemplate db;
    private final UserStore users;
    private final TokenService tokens;
    private final GoogleIdentity google;
    private final AuthService auth;
    private final GoogleRegistrationTickets registrations;

    GoogleAccountService(JdbcTemplate db, UserStore users, TokenService tokens, GoogleIdentity google,
        AuthService auth, GoogleRegistrationTickets registrations) {
        this.db = db;
        this.users = users;
        this.tokens = tokens;
        this.google = google;
        this.auth = auth;
        this.registrations = registrations;
    }

    record Status(boolean enabled, boolean linked) {}
    record Verification(String verificationEmail) {}

    Status status(long userId) {
        boolean linked = !db.queryForList("SELECT google_subject FROM USER_GOOGLE_ACCOUNTS WHERE user_id=?",
            String.class, userId).isEmpty();
        return new Status(google.enabled(), linked);
    }

    @Transactional
    public Object login(GoogleIdentity.Account account) {
        var ids = db.queryForList("SELECT user_id FROM USER_GOOGLE_ACCOUNTS WHERE google_subject=?",
            Long.class, account.subject());
        if (ids.isEmpty()) {
            requireNewEmail(account.email());
            return registrations.issue(account);
        }
        long userId = ids.getFirst();
        lockUser(userId);
        var remaining = db.queryForList("""
            SELECT user_id FROM USER_GOOGLE_ACCOUNTS WHERE user_id=? AND google_subject=? FOR UPDATE
            """, Long.class, userId, account.subject());
        if (remaining.isEmpty()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Liên kết Google đã thay đổi. Vui lòng thử lại.");
        }
        var user = users.byId(userId).orElseThrow(ApiException::unauthorized);
        checkEmail(user, account);
        if ("PENDING_VERIFICATION".equals(user.status())) {
            return new Verification(user.email());
        }
        requireActive(user);
        return tokens.issue(user);
    }

    @Transactional
    public Object register(GoogleIdentity.Account account, GoogleRegister registration) {
        requireNewEmail(account.email());
        try {
            var user = auth.createGoogleMember(account, registration);
            db.update("INSERT INTO USER_GOOGLE_ACCOUNTS(user_id,google_subject) VALUES(?,?)",
                user.id(), account.subject());
            if ("PENDING_VERIFICATION".equals(user.status())) {
                auth.requestOtp(account.email(), "VERIFY_EMAIL");
                return new Verification(account.email());
            }
            return tokens.issue(user);
        } catch (DuplicateKeyException ex) {
            throw new ApiException(HttpStatus.CONFLICT,
                "Email, mã sinh viên hoặc tài khoản Google đã được sử dụng.");
        }
    }

    private void requireNewEmail(String email) {
        if (users.byEmail(email).isPresent()) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                "Email đã có tài khoản UniPass. Hãy đăng nhập vào tài khoản đó rồi liên kết Google trong Hồ sơ & bảo mật.");
        }
    }

    @Transactional
    public Status link(long userId, GoogleIdentity.Account account) {
        lockUser(userId);
        checkEmail(activeUser(userId), account);
        var existing = db.queryForList("SELECT google_subject FROM USER_GOOGLE_ACCOUNTS WHERE user_id=?",
            String.class, userId);
        if (existing.isEmpty()) {
            try {
                db.update("INSERT INTO USER_GOOGLE_ACCOUNTS(user_id,google_subject) VALUES(?,?)", userId, account.subject());
            } catch (DuplicateKeyException ex) {
                throw new ApiException(HttpStatus.CONFLICT, "Tài khoản Google đã liên kết với tài khoản UniPass khác.");
            }
        } else if (!existing.getFirst().equals(account.subject())) {
            throw new ApiException(HttpStatus.CONFLICT, "Hãy hủy liên kết Google hiện tại trước.");
        }
        return new Status(google.enabled(), true);
    }

    @Transactional
    public Status unlink(long userId) {
        lockUser(userId);
        var user = users.byId(userId).orElseThrow(ApiException::unauthorized);
        if (!AuthService.hasPassword(user)) {
            throw new ApiException(HttpStatus.CONFLICT, "Hãy đặt mật khẩu qua Quên mật khẩu trước khi hủy liên kết Google.");
        }
        db.update("DELETE FROM USER_GOOGLE_ACCOUNTS WHERE user_id=?", userId);
        return new Status(google.enabled(), false);
    }

    private void lockUser(long userId) {
        db.queryForList("SELECT user_id FROM USERS WHERE user_id=? FOR UPDATE", Long.class, userId);
    }

    private UserStore.User activeUser(long id) {
        var user = users.byId(id).orElseThrow(ApiException::unauthorized);
        requireActive(user);
        return user;
    }

    private void requireActive(UserStore.User user) {
        if (!"ACTIVE".equals(user.status())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Tài khoản chưa xác minh hoặc đã bị khóa.");
        }
    }

    private void checkEmail(UserStore.User user, GoogleIdentity.Account account) {
        if (!AuthService.email(user.email()).equals(account.email())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Email Google phải trùng email tài khoản UniPass.");
        }
    }
}
