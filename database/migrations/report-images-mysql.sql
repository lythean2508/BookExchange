-- Chọn database ứng dụng trước khi chạy. Có thể chạy lại an toàn.
CREATE TABLE IF NOT EXISTS REPORT_IMAGES (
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
