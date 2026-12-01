package com.uit.bookexchange.user;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.uit.bookexchange.api.ApiException;

@Service
class AvatarService {
    private final JdbcTemplate db;
    private final UserStore users;

    AvatarService(JdbcTemplate db, UserStore users) {
        this.db = db;
        this.users = users;
    }

    @Transactional
    public UserStore.Profile replace(long userId, byte[] jpeg) {
        lockUser(userId);
        String version = UUID.randomUUID().toString();
        int updated = db.update("UPDATE USER_AVATARS SET version=?,image_data=? WHERE user_id=?", version, jpeg, userId);
        if (updated == 0) {
            db.update("INSERT INTO USER_AVATARS(user_id,version,image_data) VALUES(?,?,?)", userId, version, jpeg);
        }
        String url = "/api/v1/users/" + userId + "/avatar/" + version + ".jpg";
        db.update("UPDATE USERS SET avatar=? WHERE user_id=?", url, userId);
        return users.profile(userId);
    }

    @Transactional
    public UserStore.Profile remove(long userId) {
        lockUser(userId);
        db.update("DELETE FROM USER_AVATARS WHERE user_id=?", userId);
        db.update("UPDATE USERS SET avatar=NULL WHERE user_id=?", userId);
        return users.profile(userId);
    }

    byte[] read(long userId, String version) {
        return db.query("""
            SELECT a.image_data FROM USER_AVATARS a JOIN USERS u ON a.user_id=u.user_id
            WHERE a.user_id=? AND a.version=? AND u.status='ACTIVE'
            """, (row, index) -> row.getBytes(1), userId, version).stream().findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy ảnh đại diện."));
    }

    private void lockUser(long userId) {
        db.queryForList("SELECT user_id FROM USERS WHERE user_id=? FOR UPDATE", Long.class, userId);
    }
}
