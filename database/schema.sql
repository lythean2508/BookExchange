-- =====================================================================
-- 01. KHỞI TẠO DATABASE VÀ CẤU HÌNH PHIÊN
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `student_exchange`
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE `student_exchange`;

SET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;
SET SESSION time_zone = '+00:00';

-- Bật chế độ nghiêm ngặt để ngăn giá trị ENUM không hợp lệ,
-- dữ liệu bị cắt ngắn và ngày tháng không hợp lệ.
-- Các kết nối ứng dụng cũng cần được cấu hình tương ứng.
SET SESSION sql_mode =
    'STRICT_TRANS_TABLES,ONLY_FULL_GROUP_BY,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';


-- =====================================================================
-- 02. ROLES — DANH MỤC VAI TRÒ
-- =====================================================================

CREATE TABLE `ROLES` (
    `role_id` BIGINT NOT NULL AUTO_INCREMENT,
    `role_name` VARCHAR(20)
        CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    `description` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`role_id`),

    UNIQUE KEY `uq_roles_name` (`role_name`),

    CONSTRAINT `ck_roles_name`
        CHECK (`role_name` IN ('MEMBER', 'ADMIN'))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 03. UNIVERSITIES — DANH SÁCH TRƯỜNG
-- =====================================================================

CREATE TABLE `UNIVERSITIES` (
    `university_id` BIGINT NOT NULL AUTO_INCREMENT,
    `university_name` VARCHAR(150) NOT NULL,
    `address` VARCHAR(255) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`university_id`),

    CONSTRAINT `ck_universities_name`
        CHECK (CHAR_LENGTH(TRIM(`university_name`)) > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 04. CAMPUSES — CƠ SỞ ĐÀO TẠO
-- =====================================================================

CREATE TABLE `CAMPUSES` (
    `campus_id` BIGINT NOT NULL AUTO_INCREMENT,
    `university_id` BIGINT NOT NULL,
    `campus_name` VARCHAR(150) NOT NULL,
    `address` VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`campus_id`),

    UNIQUE KEY `uq_campuses_university_name`
        (`university_id`, `campus_name`),

    CONSTRAINT `fk_campuses_university`
        FOREIGN KEY (`university_id`)
        REFERENCES `UNIVERSITIES` (`university_id`),

    CONSTRAINT `ck_campuses_name`
        CHECK (CHAR_LENGTH(TRIM(`campus_name`)) > 0),

    CONSTRAINT `ck_campuses_address`
        CHECK (CHAR_LENGTH(TRIM(`address`)) > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 05. SUBJECTS — HỌC PHẦN
-- =====================================================================

CREATE TABLE `SUBJECTS` (
    `subject_id` BIGINT NOT NULL AUTO_INCREMENT,
    `university_id` BIGINT NOT NULL,
    `subject_code` VARCHAR(30) NOT NULL,
    `subject_name` VARCHAR(150) NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`subject_id`),

    UNIQUE KEY `uq_subjects_university_code`
        (`university_id`, `subject_code`),

    CONSTRAINT `fk_subjects_university`
        FOREIGN KEY (`university_id`)
        REFERENCES `UNIVERSITIES` (`university_id`),

    CONSTRAINT `ck_subjects_code`
        CHECK (CHAR_LENGTH(TRIM(`subject_code`)) > 0),

    CONSTRAINT `ck_subjects_name`
        CHECK (CHAR_LENGTH(TRIM(`subject_name`)) > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 06. USERS — TÀI KHOẢN SINH VIÊN
-- Chuẩn hóa university_role thành university_id,
-- campus_role thành campus_id.
-- Cột password chỉ lưu mật khẩu đã băm, không lưu mật khẩu rõ.
-- Service phải kiểm tra campus_id thuộc đúng university_id.
-- =====================================================================

CREATE TABLE `USERS` (
    `user_id` BIGINT NOT NULL AUTO_INCREMENT,
    `role_id` BIGINT NOT NULL,
    `university_id` BIGINT NOT NULL,
    `campus_id` BIGINT NULL,
    `student_code` VARCHAR(30) NOT NULL,
    `full_name` VARCHAR(100) NOT NULL,

    `email` VARCHAR(254)
        COLLATE utf8mb4_0900_as_ci NOT NULL,

    `password` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(20) NULL,
    `avatar` VARCHAR(1000) NULL,
    `trust_score` DECIMAL(3,2) NOT NULL DEFAULT 0.00,

    `status` ENUM(
        'PENDING_VERIFICATION',
        'ACTIVE',
        'LOCKED'
    ) NOT NULL DEFAULT 'PENDING_VERIFICATION',

    `banned_reason` VARCHAR(500) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`user_id`),

    UNIQUE KEY `uq_users_email` (`email`),

    UNIQUE KEY `uq_users_university_student`
        (`university_id`, `student_code`),

    KEY `ix_users_role` (`role_id`),
    KEY `ix_users_campus` (`campus_id`),
    KEY `ix_users_status_created` (`status`, `created_at`),

    CONSTRAINT `fk_users_role`
        FOREIGN KEY (`role_id`)
        REFERENCES `ROLES` (`role_id`),

    CONSTRAINT `fk_users_university`
        FOREIGN KEY (`university_id`)
        REFERENCES `UNIVERSITIES` (`university_id`),

    CONSTRAINT `fk_users_campus`
        FOREIGN KEY (`campus_id`)
        REFERENCES `CAMPUSES` (`campus_id`),

    CONSTRAINT `ck_users_student_code`
        CHECK (CHAR_LENGTH(TRIM(`student_code`)) > 0),

    CONSTRAINT `ck_users_full_name`
        CHECK (CHAR_LENGTH(TRIM(`full_name`)) > 0),

    CONSTRAINT `ck_users_email`
        CHECK (CHAR_LENGTH(TRIM(`email`)) > 0),

    CONSTRAINT `ck_users_password`
        CHECK (CHAR_LENGTH(TRIM(`password`)) > 0),

    CONSTRAINT `ck_users_trust_score`
        CHECK (`trust_score` BETWEEN 0.00 AND 5.00),

    CONSTRAINT `ck_users_banned_reason`
        CHECK (
            `status` <> 'LOCKED'
            OR (
                `banned_reason` IS NOT NULL
                AND CHAR_LENGTH(TRIM(`banned_reason`)) > 0
            )
        )
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 07. ACCOUNT_TOKENS — OTP XÁC MINH VÀ KHÔI PHỤC MẬT KHẨU
-- otp_code lưu HMAC-SHA-256 dạng hex; khóa bí mật đặt tại Backend.
-- email là tham chiếu logic theo tài liệu, không phải khóa ngoại.
-- UNIQUE(email, otp_type) giới hạn một mã hiện hành mỗi mục đích.
-- Service kiểm tra hết hạn, số lần thử và xóa token khi sử dụng thành công.
-- =====================================================================

CREATE TABLE `ACCOUNT_TOKENS` (
    `otp_id` BIGINT NOT NULL AUTO_INCREMENT,

    `email` VARCHAR(254)
        COLLATE utf8mb4_0900_as_ci NOT NULL,

    `otp_code` CHAR(64)
        CHARACTER SET ascii COLLATE ascii_bin NOT NULL,

    `otp_type` ENUM(
        'VERIFY_EMAIL',
        'RESET_PASSWORD'
    ) NOT NULL,

    `expire_at` TIMESTAMP NOT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`otp_id`),

    -- Index tổ hợp này đồng thời hỗ trợ truy vấn theo email.
    UNIQUE KEY `uq_account_tokens_email_type` (`email`, `otp_type`),

    KEY `ix_account_tokens_expire` (`expire_at`),

    CONSTRAINT `ck_account_tokens_email`
        CHECK (CHAR_LENGTH(TRIM(`email`)) > 0),

    CONSTRAINT `ck_account_tokens_hash_length`
        CHECK (CHAR_LENGTH(`otp_code`) = 64),

    CONSTRAINT `ck_account_tokens_expire`
        CHECK (`expire_at` > `created_at`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 08. CATEGORIES — CÂY DANH MỤC
-- FK tự tham chiếu hợp lệ ngay trong CREATE TABLE.
-- Service phải ngăn tự làm cha và chu trình nhiều cấp.
-- =====================================================================

CREATE TABLE `CATEGORIES` (
    `category_id` BIGINT NOT NULL AUTO_INCREMENT,
    `category_name` VARCHAR(100) NOT NULL,
    `parent_id` BIGINT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`category_id`),

    KEY `ix_categories_parent` (`parent_id`),

    CONSTRAINT `fk_categories_parent`
        FOREIGN KEY (`parent_id`)
        REFERENCES `CATEGORIES` (`category_id`),

    CONSTRAINT `ck_categories_name`
        CHECK (CHAR_LENGTH(TRIM(`category_name`)) > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 09. ITEMS — BÀI ĐĂNG NHƯỢNG ĐỒ
-- GIVEAWAY: price = 0.
-- EXCHANGE: price IS NULL.
-- SALE: price > 0.
-- Dùng IS NOT NULL tường minh để CHECK không bị vượt qua bởi UNKNOWN.
-- =====================================================================

CREATE TABLE `ITEMS` (
    `item_id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `category_id` BIGINT NOT NULL,
    `subject_id` BIGINT NULL,
    `campus_id` BIGINT NOT NULL,
    `approved_by` BIGINT NULL,
    `title` VARCHAR(200) NOT NULL,
    `description` TEXT NOT NULL,

    `trade_type` ENUM(
        'GIVEAWAY',
        'EXCHANGE',
        'SALE'
    ) NOT NULL,

    `price` DECIMAL(12,0) NULL,
    `desired_exchange` VARCHAR(500) NULL,
    `item_condition` TINYINT UNSIGNED NOT NULL,
    `condition_note` VARCHAR(1000) NULL,

    `status` ENUM(
        'PENDING',
        'AVAILABLE',
        'RESERVED',
        'COMPLETED',
        'REJECTED',
        'HIDDEN'
    ) NOT NULL DEFAULT 'PENDING',

    `rejection_reason` VARCHAR(500) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`item_id`),

    KEY `ix_items_owner_created` (`user_id`, `created_at`),
    KEY `ix_items_category` (`category_id`),
    KEY `ix_items_subject` (`subject_id`),
    KEY `ix_items_campus` (`campus_id`),
    KEY `ix_items_approver` (`approved_by`),

    KEY `ix_items_listing`
        (`status`, `campus_id`, `category_id`, `created_at`),

    KEY `ix_items_type_price` (`trade_type`, `price`),

    FULLTEXT KEY `ft_items_content` (`title`, `description`),

    CONSTRAINT `fk_items_owner`
        FOREIGN KEY (`user_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `fk_items_category`
        FOREIGN KEY (`category_id`)
        REFERENCES `CATEGORIES` (`category_id`),

    CONSTRAINT `fk_items_subject`
        FOREIGN KEY (`subject_id`)
        REFERENCES `SUBJECTS` (`subject_id`),

    CONSTRAINT `fk_items_campus`
        FOREIGN KEY (`campus_id`)
        REFERENCES `CAMPUSES` (`campus_id`),

    CONSTRAINT `fk_items_approver`
        FOREIGN KEY (`approved_by`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `ck_items_title`
        CHECK (CHAR_LENGTH(TRIM(`title`)) > 0),

    CONSTRAINT `ck_items_description`
        CHECK (CHAR_LENGTH(TRIM(`description`)) > 0),

    CONSTRAINT `ck_items_condition`
        CHECK (`item_condition` BETWEEN 0 AND 100),

    CONSTRAINT `ck_items_price`
        CHECK (
            (
                `trade_type` = 'GIVEAWAY'
                AND `price` IS NOT NULL
                AND `price` = 0
            )
            OR
            (
                `trade_type` = 'EXCHANGE'
                AND `price` IS NULL
            )
            OR
            (
                `trade_type` = 'SALE'
                AND `price` IS NOT NULL
                AND `price` > 0
            )
        ),

    CONSTRAINT `ck_items_moderation`
        CHECK (
            (
                `status` = 'PENDING'
                AND `approved_by` IS NULL
            )
            OR
            (
                `status` IN (
                    'AVAILABLE', 'RESERVED', 'COMPLETED', 'REJECTED'
                )
                AND `approved_by` IS NOT NULL
            )
            OR `status` = 'HIDDEN'
        ),

    CONSTRAINT `ck_items_rejection_reason`
        CHECK (
            `status` <> 'REJECTED'
            OR (
                `rejection_reason` IS NOT NULL
                AND CHAR_LENGTH(TRIM(`rejection_reason`)) > 0
            )
        )
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 10. ITEM_IMAGES — HÌNH ẢNH BÀI ĐĂNG
-- Cho phép nhiều ảnh thường và tối đa một ảnh bìa cho mỗi bài.
-- Tổng cộng tối đa 6 ảnh/bài, bao gồm ảnh bìa; không bắt buộc có ảnh bìa.
-- CASCADE chỉ xóa metadata; Backend phải xóa tệp trên storage riêng.
-- =====================================================================

CREATE TABLE `ITEM_IMAGES` (
    `image_id` BIGINT NOT NULL AUTO_INCREMENT,
    `item_id` BIGINT NOT NULL,
    `image_url` VARCHAR(1000) NOT NULL,
    `is_thumbnail` BOOLEAN NOT NULL DEFAULT 0,
    -- Mỗi bài có 6 vị trí. Backend truyền một vị trí còn trống từ 1 đến 6.
    -- Không đặt DEFAULT để tránh mọi ảnh cùng chiếm vị trí 1.
    `image_position` TINYINT UNSIGNED NOT NULL,
    -- Cột tự tính: Backend không truyền giá trị khi INSERT hoặc UPDATE.
    `thumbnail_item_id` BIGINT
        GENERATED ALWAYS AS (
            CASE WHEN `is_thumbnail` = 1 THEN `item_id` ELSE NULL END
        ) VIRTUAL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`image_id`),

    -- Nhiều ảnh thường có thumbnail_item_id = NULL nên không trùng UNIQUE.
    -- Ảnh bìa có thumbnail_item_id = item_id nên mỗi bài chỉ có tối đa một.
    UNIQUE KEY `uq_item_images_one_thumbnail` (`thumbnail_item_id`),

    -- Index riêng phục vụ FK và truy vấn ảnh theo bài.
    -- UNIQUE này đồng thời hỗ trợ FK item_id.
    UNIQUE KEY `uq_item_images_position` (`item_id`, `image_position`),

    CONSTRAINT `fk_item_images_item`
        FOREIGN KEY (`item_id`)
        REFERENCES `ITEMS` (`item_id`)
        ON DELETE CASCADE,

    -- CHECK + NOT NULL + UNIQUE bảo đảm tối đa 6 ảnh mỗi bài,
    -- kể cả khi nhiều yêu cầu ghi dữ liệu đồng thời.
    CONSTRAINT `ck_item_images_position`
        CHECK (`image_position` BETWEEN 1 AND 6),

    CONSTRAINT `ck_item_images_thumbnail`
        CHECK (`is_thumbnail` IN (0, 1)),

    CONSTRAINT `ck_item_images_url`
        CHECK (CHAR_LENGTH(TRIM(`image_url`)) > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 11. EXCHANGE_REQUESTS — ĐỀ XUẤT VÀ GIAO DỊCH
-- Service kiểm tra loại giao dịch thông qua ITEMS:
--   GIVEAWAY: không có bài đối ứng, compensation_amount = 0.
--   EXCHANGE: có bài đối ứng, compensation_amount = 0.
--   SALE: không có bài đối ứng, compensation_amount > 0.
-- Quy tắc liên bảng này không thể thực hiện bằng CHECK thông thường.
-- =====================================================================

CREATE TABLE `EXCHANGE_REQUESTS` (
    `request_id` BIGINT NOT NULL AUTO_INCREMENT,
    `sender_id` BIGINT NOT NULL,
    `receiver_id` BIGINT NOT NULL,
    `target_item_id` BIGINT NOT NULL,
    `offered_item_id` BIGINT NULL,
    `compensation_amount` DECIMAL(12,0) NOT NULL DEFAULT 0,
    `meeting_location` VARCHAR(255) NULL,
    `meeting_time` DATETIME NULL,
    `note` VARCHAR(1000) NULL,

    `status` ENUM(
        'PENDING',
        'ACCEPTED',
        'SENDER_CONFIRMED',
        'RECEIVER_CONFIRMED',
        'REJECTED',
        'CANCELLED',
        'COMPLETED'
    ) NOT NULL DEFAULT 'PENDING',

    `completed_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`request_id`),

    KEY `ix_requests_sender`
        (`sender_id`, `status`, `created_at`),

    KEY `ix_requests_receiver`
        (`receiver_id`, `status`, `created_at`),

    KEY `ix_requests_target` (`target_item_id`, `status`),
    KEY `ix_requests_offered` (`offered_item_id`, `status`),

    CONSTRAINT `fk_requests_sender`
        FOREIGN KEY (`sender_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `fk_requests_receiver`
        FOREIGN KEY (`receiver_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `fk_requests_target`
        FOREIGN KEY (`target_item_id`)
        REFERENCES `ITEMS` (`item_id`),

    CONSTRAINT `fk_requests_offered`
        FOREIGN KEY (`offered_item_id`)
        REFERENCES `ITEMS` (`item_id`),

    CONSTRAINT `ck_requests_distinct_users`
        CHECK (`sender_id` <> `receiver_id`),

    CONSTRAINT `ck_requests_distinct_items`
        CHECK (
            `offered_item_id` IS NULL
            OR `offered_item_id` <> `target_item_id`
        ),

    CONSTRAINT `ck_requests_compensation`
        CHECK (`compensation_amount` >= 0),

    CONSTRAINT `ck_requests_completion`
        CHECK (
            (
                `status` = 'COMPLETED'
                AND `completed_at` IS NOT NULL
            )
            OR
            (
                `status` <> 'COMPLETED'
                AND `completed_at` IS NULL
            )
        ),

    CONSTRAINT `ck_requests_completed_time`
        CHECK (
            `completed_at` IS NULL
            OR `completed_at` >= `created_at`
        )
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 12. REVIEWS — ĐÁNH GIÁ UY TÍN
-- Service xác minh giao dịch COMPLETED và đúng hai người tham gia.
-- UNIQUE dưới đây không tự bảo đảm người đánh giá thuộc giao dịch.
-- =====================================================================

CREATE TABLE `REVIEWS` (
    `review_id` BIGINT NOT NULL AUTO_INCREMENT,
    `request_id` BIGINT NOT NULL,
    `reviewer_id` BIGINT NOT NULL,
    `reviewee_id` BIGINT NOT NULL,
    `rating` TINYINT UNSIGNED NOT NULL,
    `comment` VARCHAR(1000) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`review_id`),

    UNIQUE KEY `uq_reviews_request_reviewer`
        (`request_id`, `reviewer_id`),

    KEY `ix_reviews_reviewer` (`reviewer_id`),
    KEY `ix_reviews_reviewee_created` (`reviewee_id`, `created_at`),

    CONSTRAINT `fk_reviews_request`
        FOREIGN KEY (`request_id`)
        REFERENCES `EXCHANGE_REQUESTS` (`request_id`),

    CONSTRAINT `fk_reviews_reviewer`
        FOREIGN KEY (`reviewer_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `fk_reviews_reviewee`
        FOREIGN KEY (`reviewee_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `ck_reviews_rating`
        CHECK (`rating` BETWEEN 1 AND 5),

    CONSTRAINT `ck_reviews_distinct_users`
        CHECK (`reviewer_id` <> `reviewee_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 13. REPORTS — BÁO CÁO VI PHẠM
-- target_id là tham chiếu logic theo target_type, không phải FK đa bảng.
-- Backend kiểm tra mục tiêu tồn tại và ngăn xóa mục tiêu có báo cáo.
-- =====================================================================

CREATE TABLE `REPORTS` (
    `report_id` BIGINT NOT NULL AUTO_INCREMENT,
    `reporter_id` BIGINT NOT NULL,
    `target_type` ENUM('USER', 'ITEM') NOT NULL,
    `target_id` BIGINT NOT NULL,

    `reason` ENUM(
        'SPAM',
        'FRAUD',
        'NO_SHOW',
        'COPYRIGHT',
        'INAPPROPRIATE',
        'OTHER'
    ) NOT NULL,

    `description` TEXT NOT NULL,

    `status` ENUM(
        'OPEN',
        'IN_REVIEW',
        'RESOLVED',
        'DISMISSED'
    ) NOT NULL DEFAULT 'OPEN',

    `resolved_by` BIGINT NULL,
    `admin_note` VARCHAR(1000) NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`report_id`),

    KEY `ix_reports_reporter_created` (`reporter_id`, `created_at`),
    KEY `ix_reports_target` (`target_type`, `target_id`),
    KEY `ix_reports_status_created` (`status`, `created_at`),
    KEY `ix_reports_resolver` (`resolved_by`),

    CONSTRAINT `fk_reports_reporter`
        FOREIGN KEY (`reporter_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `fk_reports_resolver`
        FOREIGN KEY (`resolved_by`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `ck_reports_target`
        CHECK (`target_id` > 0),

    CONSTRAINT `ck_reports_description`
        CHECK (CHAR_LENGTH(TRIM(`description`)) > 0),

    CONSTRAINT `ck_reports_resolution`
        CHECK (
            (
                `status` = 'OPEN'
                AND `resolved_by` IS NULL
            )
            OR
            (
                `status` = 'IN_REVIEW'
                AND `resolved_by` IS NOT NULL
            )
            OR
            (
                `status` IN ('RESOLVED', 'DISMISSED')
                AND `resolved_by` IS NOT NULL
                AND `admin_note` IS NOT NULL
                AND CHAR_LENGTH(TRIM(`admin_note`)) > 0
            )
        )
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 14. CONVERSATIONS — HỘI THOẠI
-- Chuẩn hóa cặp người dùng:
-- user_one_id = ID nhỏ hơn, user_two_id = ID lớn hơn.
-- Service kiểm tra một trong hai người là chủ bài khi tạo hội thoại.
-- =====================================================================

-- Ảnh bằng chứng riêng tư, tối đa 6 ảnh mỗi báo cáo.
CREATE TABLE REPORT_IMAGES (
    image_id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    report_id BIGINT NOT NULL,
    image_position SMALLINT NOT NULL,
    image_data MEDIUMBLOB NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_report_images_report FOREIGN KEY (report_id) REFERENCES REPORTS(report_id) ON DELETE CASCADE,
    CONSTRAINT ck_report_images_position CHECK (image_position BETWEEN 1 AND 6),
    CONSTRAINT ck_report_images_size CHECK (OCTET_LENGTH(image_data) BETWEEN 1 AND 5242880),
    CONSTRAINT uq_report_images_position UNIQUE (report_id, image_position)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `CONVERSATIONS` (
    `conversation_id` BIGINT NOT NULL AUTO_INCREMENT,
    `item_id` BIGINT NOT NULL,
    `user_one_id` BIGINT NOT NULL,
    `user_two_id` BIGINT NOT NULL,
    `last_message_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`conversation_id`),

    UNIQUE KEY `uq_conversations_item_users`
        (`item_id`, `user_one_id`, `user_two_id`),

    KEY `ix_conversations_user_one`
        (`user_one_id`, `last_message_at`),

    KEY `ix_conversations_user_two`
        (`user_two_id`, `last_message_at`),

    CONSTRAINT `fk_conversations_item`
        FOREIGN KEY (`item_id`)
        REFERENCES `ITEMS` (`item_id`),

    CONSTRAINT `fk_conversations_user_one`
        FOREIGN KEY (`user_one_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `fk_conversations_user_two`
        FOREIGN KEY (`user_two_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `ck_conversations_user_order`
        CHECK (`user_one_id` < `user_two_id`)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 15. MESSAGES — TIN NHẮN
-- Service kiểm tra sender_id thuộc hội thoại.
-- content chứa văn bản hoặc URL ảnh theo message_type.
-- =====================================================================

CREATE TABLE `MESSAGES` (
    `message_id` BIGINT NOT NULL AUTO_INCREMENT,
    `conversation_id` BIGINT NOT NULL,
    `sender_id` BIGINT NOT NULL,
    `content` TEXT NOT NULL,
    `message_type` ENUM('TEXT', 'IMAGE') NOT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`message_id`),

    KEY `ix_messages_conversation`
        (`conversation_id`, `message_id`),

    KEY `ix_messages_sender` (`sender_id`),

    CONSTRAINT `fk_messages_conversation`
        FOREIGN KEY (`conversation_id`)
        REFERENCES `CONVERSATIONS` (`conversation_id`),

    CONSTRAINT `fk_messages_sender`
        FOREIGN KEY (`sender_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `ck_messages_content`
        CHECK (CHAR_LENGTH(TRIM(`content`)) > 0),

    CONSTRAINT `ck_messages_is_read`
        CHECK (`is_read` IN (0, 1))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 16. NOTIFICATIONS — THÔNG BÁO
-- reference_id là tham chiếu logic theo type:
-- ITEM → ITEMS; EXCHANGE → EXCHANGE_REQUESTS;
-- REVIEW → REVIEWS; REPORT → REPORTS; SYSTEM → NULL.
-- =====================================================================

CREATE TABLE `NOTIFICATIONS` (
    `notification_id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `message` VARCHAR(1000) NOT NULL,

    `type` ENUM(
        'ITEM',
        'EXCHANGE',
        'REVIEW',
        'REPORT',
        'SYSTEM'
    ) NOT NULL,

    `reference_id` BIGINT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT 0,
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (`notification_id`),

    KEY `ix_notifications_inbox`
        (`user_id`, `is_read`, `created_at`),

    CONSTRAINT `fk_notifications_user`
        FOREIGN KEY (`user_id`)
        REFERENCES `USERS` (`user_id`),

    CONSTRAINT `ck_notifications_title`
        CHECK (CHAR_LENGTH(TRIM(`title`)) > 0),

    CONSTRAINT `ck_notifications_message`
        CHECK (CHAR_LENGTH(TRIM(`message`)) > 0),

    CONSTRAINT `ck_notifications_is_read`
        CHECK (`is_read` IN (0, 1)),

    CONSTRAINT `ck_notifications_reference`
        CHECK (
            (
                `type` = 'SYSTEM'
                AND `reference_id` IS NULL
            )
            OR
            (
                `type` <> 'SYSTEM'
                AND `reference_id` IS NOT NULL
                AND `reference_id` > 0
            )
        )
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;


-- =====================================================================
-- 17. KHỞI TẠO VAI TRÒ CƠ BẢN
-- Không tạo tài khoản hoặc mật khẩu Admin mặc định.
-- Ứng dụng tra role_id theo role_name, không phụ thuộc ID cố định.
-- =====================================================================

INSERT INTO `ROLES` (`role_name`, `description`)
VALUES
    ('MEMBER', 'Sinh viên sử dụng các chức năng trao đổi và giao dịch'),
    ('ADMIN', 'Quản trị tài khoản, danh mục, bài đăng và báo cáo vi phạm');


-- =====================================================================
-- 18. KIỂM TRA KẾT QUẢ KHỞI TẠO
-- Với database mới, kết quả phải có 15 bảng và 2 vai trò.
-- Các FK không khai báo hành động xóa dùng mặc định NO ACTION;
-- InnoDB chặn xóa bản ghi cha đang được tham chiếu.
-- =====================================================================

SELECT VERSION() AS `mysql_version`,
       DATABASE() AS `database_name`;

SELECT COUNT(*) AS `total_tables`
FROM `information_schema`.`tables`
WHERE `table_schema` = DATABASE()
  AND `table_type` = 'BASE TABLE';

SHOW TABLES;

SELECT `role_id`, `role_name`, `description`
FROM `ROLES`
ORDER BY `role_id`;