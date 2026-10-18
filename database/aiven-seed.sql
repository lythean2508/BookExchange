-- Chạy sau aiven-init.sql. Chỉ bổ sung danh mục, không tạo tài khoản/mật khẩu.
-- Có thể chạy lại tuần tự; không chạy đồng thời nhiều phiên seed.
USE `defaultdb`;
SET NAMES utf8mb4 COLLATE utf8mb4_0900_ai_ci;
START TRANSACTION;

INSERT INTO UNIVERSITIES(university_name)
SELECT 'Đại học Công nghệ Thông tin - ĐHQG TP.HCM'
WHERE NOT EXISTS (SELECT 1 FROM UNIVERSITIES
    WHERE university_name='Đại học Công nghệ Thông tin - ĐHQG TP.HCM');
SET @uit_id = (SELECT MIN(university_id) FROM UNIVERSITIES
    WHERE university_name='Đại học Công nghệ Thông tin - ĐHQG TP.HCM');

INSERT INTO CAMPUSES(university_id,campus_name,address)
SELECT @uit_id,'Cơ sở chính','Khu đô thị Đại học Quốc gia TP.HCM'
WHERE NOT EXISTS (SELECT 1 FROM CAMPUSES
    WHERE university_id=@uit_id AND campus_name='Cơ sở chính');

INSERT INTO SUBJECTS(university_id,subject_code,subject_name)
SELECT @uit_id,'IT001','Nhập môn lập trình'
WHERE NOT EXISTS (SELECT 1 FROM SUBJECTS
    WHERE university_id=@uit_id AND subject_code='IT001');

INSERT INTO CATEGORIES(category_name)
SELECT 'Sách và giáo trình' WHERE NOT EXISTS (SELECT 1 FROM CATEGORIES
    WHERE category_name='Sách và giáo trình' AND parent_id IS NULL);
INSERT INTO CATEGORIES(category_name)
SELECT 'Đồ dùng học tập' WHERE NOT EXISTS (SELECT 1 FROM CATEGORIES
    WHERE category_name='Đồ dùng học tập' AND parent_id IS NULL);
COMMIT;

-- Dùng ID thực tế dưới đây khi test API; không giả định ID luôn bằng 1.
SELECT university_id,university_name FROM UNIVERSITIES WHERE university_id=@uit_id;
SELECT campus_id,university_id,campus_name FROM CAMPUSES WHERE university_id=@uit_id;
SELECT category_id,category_name FROM CATEGORIES WHERE parent_id IS NULL;
SELECT subject_id,subject_code,subject_name FROM SUBJECTS WHERE university_id=@uit_id;
