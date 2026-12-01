package com.uit.bookexchange.auth;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.user.UserStore;

@Service
class GoogleAccountService {
    private final JdbcTemplate db;
    private final UserStore users;
    private final TokenService tokens;
    private final GoogleIdentity google;

    GoogleAccountService(JdbcTemplate db, UserStore users, TokenService tokens, GoogleIdentity google) {
        this.db = db;
        this.users = users;
        this.tokens = tokens;
        this.google = google;
    }

    record Status(boolean enabled, boolean linked) {}

    Status status(long userId) {
        boolean linked = !db.queryForList("SELECT google_subject FROM USER_GOOGLE_ACCOUNTS WHERE user_id=?",
            String.class, userId).isEmpty();
        return new Status(google.enabled(), linked);
    }

    @Transactional
    public TokenService.Token login(GoogleIdentity.Account account) {
        var ids = db.queryForList("SELECT user_id FROM USER_GOOGLE_ACCOUNTS WHERE google_subject=?",
            Long.class, account.subject());
        if (ids.isEmpty()) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                "Google chưa được liên kết. Đăng nhập bằng email rồi vào Hồ sơ & bảo mật để liên kết.");
        }
        long userId = ids.getFirst();
        lockUser(userId);
        var remaining = db.queryForList("""
            SELECT user_id FROM USER_GOOGLE_ACCOUNTS WHERE user_id=? AND google_subject=? FOR UPDATE
            """, Long.class, userId, account.subject());
        if (remaining.isEmpty()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Liên kết Google đã thay đổi. Vui lòng thử lại.");
        }
        var user = activeUser(userId);
        checkEmail(user, account);
        return tokens.issue(user);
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
        db.update("DELETE FROM USER_GOOGLE_ACCOUNTS WHERE user_id=?", userId);
        return new Status(google.enabled(), false);
    }

    private void lockUser(long userId) {
        db.queryForList("SELECT user_id FROM USERS WHERE user_id=? FOR UPDATE", Long.class, userId);
    }

    private UserStore.User activeUser(long id) {
        var user = users.byId(id).orElseThrow(ApiException::unauthorized);
        if (!"ACTIVE".equals(user.status())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Tài khoản chưa xác minh hoặc đã bị khóa.");
        }
        return user;
    }

    private void checkEmail(UserStore.User user, GoogleIdentity.Account account) {
        if (!AuthService.email(user.email()).equals(account.email())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Email Google phải trùng email tài khoản UniPass.");
        }
    }
}
