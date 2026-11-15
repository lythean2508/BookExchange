-- Dữ liệu danh mục cho database mới. Chạy sau supabase-schema.sql.
BEGIN;
SET LOCAL search_path TO bookexchange, pg_catalog;

INSERT INTO roles (role_name, description)
VALUES ('MEMBER', 'Thành viên'), ('ADMIN', 'Quản trị viên')
ON CONFLICT (role_name) DO NOTHING;

INSERT INTO universities (university_name)
SELECT 'Đại học Công nghệ Thông tin - ĐHQG TP.HCM'
WHERE NOT EXISTS (
    SELECT 1 FROM universities
    WHERE university_name = 'Đại học Công nghệ Thông tin - ĐHQG TP.HCM'
);

INSERT INTO campuses (university_id, campus_name, address)
SELECT MIN(university_id), 'Cơ sở chính', 'Khu đô thị Đại học Quốc gia TP.HCM'
FROM universities
WHERE university_name = 'Đại học Công nghệ Thông tin - ĐHQG TP.HCM'
ON CONFLICT (university_id, campus_name) DO NOTHING;

INSERT INTO subjects (university_id, subject_code, subject_name)
SELECT MIN(university_id), 'IT001', 'Nhập môn lập trình'
FROM universities
WHERE university_name = 'Đại học Công nghệ Thông tin - ĐHQG TP.HCM'
ON CONFLICT (university_id, subject_code) DO NOTHING;

INSERT INTO categories (category_name)
SELECT defaults.category_name
FROM (VALUES ('Sách và giáo trình'), ('Đồ dùng học tập')) AS defaults(category_name)
WHERE NOT EXISTS (
    SELECT 1 FROM categories AS existing
    WHERE existing.category_name = defaults.category_name AND existing.parent_id IS NULL
);

COMMIT;
