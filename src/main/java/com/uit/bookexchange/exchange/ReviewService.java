package com.uit.bookexchange.exchange;

import static com.uit.bookexchange.api.SqlSupport.*;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.uit.bookexchange.api.ApiException;
import com.uit.bookexchange.api.WriteTransactions;

@Service
public class ReviewService {
    @org.springframework.beans.factory.annotation.Autowired private com.uit.bookexchange.notification.NotificationService notifications;

    private final JdbcTemplate db;
    private final ExchangeService exchanges;
    private final WriteTransactions transactions;

    public ReviewService(JdbcTemplate db, ExchangeService exchanges, WriteTransactions transactions) {
        this.db = db;
        this.exchanges = exchanges;
        this.transactions = transactions;
    }

    public Map<String,Object> create(long requestId, long reviewer, int rating, String comment) {
        return transactions.run(() -> {
            var exchange = exchanges.row(requestId, true);
            exchanges.participant(exchange, reviewer);
            if (!"COMPLETED".equals(exchange.get("status")))
                throw new ApiException(HttpStatus.CONFLICT, "Chỉ đánh giá sau khi cả hai bên xác nhận hoàn tất.");
            long sender = id(exchange, "sender_id");
            long receiver = id(exchange, "receiver_id");
            long reviewee = reviewer == sender ? receiver : sender;

            // Serialize ratings for the same recipient. Order both user locks to avoid
            // conflicting with foreign-key checks when parties rate each other.
            lockUser(Math.min(sender, receiver));
            lockUser(Math.max(sender, receiver));
            if (db.queryForObject("SELECT COUNT(*) FROM REVIEWS WHERE request_id=? AND reviewer_id=?",
                Long.class, requestId, reviewer) > 0)
                throw new ApiException(HttpStatus.CONFLICT, "Bạn đã đánh giá giao dịch này.");

            long reviewId = insert(db, "review_id", """
                INSERT INTO REVIEWS(request_id, reviewer_id, reviewee_id, rating, comment)
                VALUES(?,?,?,?,?)
                """, requestId, reviewer, reviewee, rating, comment == null || comment.isBlank() ? null : comment.strip());
            db.update("""
                UPDATE USERS SET trust_score=(
                    SELECT ROUND(AVG(rating),2) FROM REVIEWS WHERE reviewee_id=?
                ) WHERE user_id=?
                """, reviewee, reviewee);
            notifications.send(reviewee,"Bạn nhận được đánh giá mới","Đối tác đã đánh giá giao dịch #"+requestId+".","REVIEW",reviewId);
            return db.queryForMap("""
                SELECT review_id AS "reviewId", request_id AS "requestId", reviewer_id AS "reviewerId",
                    reviewee_id AS "revieweeId", rating, comment, created_at AS "createdAt"
                FROM REVIEWS WHERE review_id=?
                """, reviewId);
        });
    }

    private void lockUser(long userId) {
        db.queryForObject("SELECT user_id FROM USERS WHERE user_id=? FOR UPDATE", Long.class, userId);
    }

    @Transactional(readOnly = true)
    public Map<String,Object> received(long userId, int pageNumber, int size) {
        page(pageNumber, size);
        var scores = db.queryForList("SELECT trust_score FROM USERS WHERE user_id=?", userId);
        if (scores.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND, "Không tìm thấy người dùng.");
        long total = db.queryForObject("SELECT COUNT(*) FROM REVIEWS WHERE reviewee_id=?", Long.class, userId);
        var rows = db.queryForList("""
            SELECT r.review_id AS "reviewId", u.full_name AS "reviewerName", r.rating, r.comment, r.created_at AS "createdAt"
            FROM REVIEWS r JOIN USERS u ON u.user_id=r.reviewer_id
            WHERE r.reviewee_id=? ORDER BY r.created_at DESC,r.review_id DESC LIMIT ? OFFSET ?
            """, userId, size, (long)pageNumber * size);
        return Map.of("content", rows, "trustScore", scores.getFirst().get("trust_score"),
            "page", pageNumber, "size", size, "totalElements", total, "totalPages", (total+size-1)/size);
    }
}
