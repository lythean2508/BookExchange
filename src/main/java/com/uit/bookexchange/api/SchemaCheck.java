package com.uit.bookexchange.api;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration
public class SchemaCheck {
    @Bean ApplicationRunner checkAuthSchema(JdbcTemplate db, DatabaseDialect dialect) {
        return args -> {
            if (dialect.postgres()
                && !"bookexchange".equals(db.queryForObject("SELECT current_schema()", String.class)))
                throw new IllegalStateException("PostgreSQL cần schema bookexchange và currentSchema=bookexchange trong DB_URL.");
            // JDBC queries are not covered by Hibernate's entity validation.
            db.queryForList("SELECT user_id,role_id,university_id,campus_id,student_code,full_name,email,password,phone,avatar,trust_score,status FROM USERS WHERE 1=0");
            db.queryForList("SELECT role_id,role_name FROM ROLES WHERE 1=0");
            db.queryForList("SELECT university_id FROM UNIVERSITIES WHERE 1=0");
            db.queryForList("SELECT campus_id,university_id FROM CAMPUSES WHERE 1=0");
            db.queryForList("SELECT email,otp_type,otp_code,expire_at,created_at FROM ACCOUNT_TOKENS WHERE 1=0");
            db.queryForList("SELECT review_id,request_id,reviewer_id,reviewee_id,rating,comment,created_at FROM REVIEWS WHERE 1=0");
            db.queryForList("SELECT report_id,reporter_id,target_type,target_id,reason,description,status,resolved_by,admin_note,created_at,updated_at FROM REPORTS WHERE 1=0");
            db.queryForList("SELECT image_id,report_id,image_position,image_data,created_at FROM REPORT_IMAGES WHERE 1=0");
            db.queryForList("SELECT request_id,sender_id,receiver_id,target_item_id,offered_item_id,compensation_amount,meeting_location,meeting_time,note,status,created_at,updated_at,completed_at FROM EXCHANGE_REQUESTS WHERE 1=0");
            db.queryForList("SELECT conversation_id,item_id,user_one_id,user_two_id,last_message_at FROM CONVERSATIONS WHERE 1=0");
            db.queryForList("SELECT message_id,conversation_id,sender_id,content,message_type,is_read,created_at FROM MESSAGES WHERE 1=0");
            db.queryForList("SELECT item_id,user_id,title,description,trade_type,price,item_condition,status,approved_by FROM ITEMS WHERE 1=0");
            db.queryForList("SELECT image_id,item_id,image_url,image_position,is_thumbnail,thumbnail_item_id FROM ITEM_IMAGES WHERE 1=0");
            db.queryForList("SELECT user_id,version FROM USER_AUTH_VERSIONS WHERE 1=0");
            db.queryForList("SELECT user_id,google_subject FROM USER_GOOGLE_ACCOUNTS WHERE 1=0");
            db.queryForList("SELECT user_id,version,image_data FROM USER_AVATARS WHERE 1=0");
            db.queryForList("SELECT lock_name FROM ADMIN_LOCKS WHERE 1=0");
            db.queryForList("SELECT note_id,user_id,admin_id,note FROM USER_ADMIN_NOTES WHERE 1=0");
            db.queryForList("SELECT announcement_id,request_key,payload_hash,actor_id,recipient_count FROM ADMIN_ANNOUNCEMENTS WHERE 1=0");
            db.queryForList("SELECT log_id,actor_id,action,target_type,target_id,summary FROM AUDIT_LOGS WHERE 1=0");
            db.queryForList("SELECT image_id,image_data FROM ITEM_IMAGE_CONTENTS WHERE 1=0");
            db.queryForList("SELECT image_id,message_id,conversation_id,image_data FROM CHAT_IMAGES WHERE 1=0");
            db.queryForList("SELECT campus_id,latitude,longitude FROM CAMPUS_LOCATIONS WHERE 1=0");
            db.queryForList("SELECT request_id,latitude,longitude,version FROM EXCHANGE_MEETINGS WHERE 1=0");
            if (dialect.postgres()) {
                if (db.queryForObject("""
                    SELECT COUNT(*) FROM pg_indexes WHERE schemaname='bookexchange' AND tablename='items'
                        AND indexname='ft_items_content'
                    """, Long.class) != 1)
                    throw new IllegalStateException("Thiếu chỉ mục tìm kiếm. Đối chiếu database/supabase-schema.sql.");
            } else if (db.queryForObject("SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema=DATABASE() AND LOWER(table_name)='items' AND index_type='FULLTEXT' AND index_name='ft_items_content'",Long.class)!=2) {
                throw new IllegalStateException("Thiếu FULLTEXT ft_items_content(title,description). Đối chiếu database/schema.sql.");
            }
            if (db.queryForObject("SELECT COUNT(*) FROM ROLES WHERE role_name IN ('MEMBER','ADMIN')",Long.class) != 2)
                throw new IllegalStateException("Cơ sở dữ liệu thiếu vai trò MEMBER/ADMIN. Kiểm tra bước khởi tạo dữ liệu.");
        };
    }
}
