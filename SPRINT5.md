# Sprint 5 — Bài đăng, hình ảnh và tìm kiếm

Sinh viên: Lý Thế An. Phạm vi backend theo đề cương: 10/10–24/10/2026.

## Chạy và thử

Chạy `./run.ps1` bằng PowerShell ở thư mục project, mở `http://localhost:8080/docs/index.html`. Không cần cài dịch vụ ảnh. Giữ cấu hình MySQL/Gmail của Sprint 4 trong `.env`.

1. Đăng nhập, sao chép accessToken vào Authorize.
2. Gọi `GET /api/v1/item-catalog` lấy categoryId, subjectId và campusId thực tế. Local tự bổ sung hai danh mục và IT001, không thay dữ liệu hiện có.
3. Gọi `POST /api/v1/items` với tiêu đề, mô tả, danh mục, cơ sở, hình thức, giá và độ mới. subjectId có thể null.
4. Lấy itemId trong response. Upload qua `POST /api/v1/items/{id}/images`, chọn nhiều file tại trường `files`.
5. Dùng `GET /api/v1/me/items` và chi tiết để xem bài PENDING của mình. Bài chưa duyệt chưa xuất hiện trong danh sách công khai.
6. Tài khoản ADMIN gọi `GET /api/v1/admin/items`, rồi `PUT /api/v1/admin/items/{id}/moderation` với `{"approve":true}`. Từ chối dùng `{"approve":false,"reason":"Lý do"}`.
7. Gọi `GET /api/v1/items` để tìm kiếm công khai.

Không tự tạo tài khoản ADMIN hoặc tự nâng quyền. Nếu chưa có ADMIN thử nghiệm, chủ database có thể chọn một tài khoản riêng đã xác minh và cấp vai trò bằng SQL:

```sql
-- Thay email mẫu bằng tài khoản thử nghiệm bạn chọn; chỉ thực hiện trên database phát triển.
UPDATE USERS u JOIN ROLES r ON r.role_name='ADMIN'
SET u.role_id=r.role_id WHERE u.email='admin-test@example.com';
```

Đăng nhập lại tài khoản đó để nhận JWT có vai trò ADMIN. JWT cũ sẽ bị từ chối sau khi đổi vai trò. Không gửi mật khẩu qua Git hay chia sẻ `.env`.

## Quy tắc

- GIVEAWAY: price=0; EXCHANGE: price=null; SALE: price>0. Giá nguyên VND, tối đa 12 chữ số. itemCondition từ 0–100.
- Cơ sở phải thuộc trường người đăng; môn học phải thuộc trường của cơ sở. Danh mục phải tồn tại.
- Chỉ chủ bài được sửa, ẩn, upload/xóa/chọn ảnh bìa. RESERVED/COMPLETED không được thay đổi qua các API này.
- Tạo/sửa nội dung hoặc thay đổi ảnh đưa bài về PENDING và xóa kết quả duyệt cũ. Chỉ AVAILABLE được công khai, kể cả API nội dung ảnh. Chủ bài/ADMIN xem ảnh chưa công khai bằng Authorization header (frontend cần fetch blob với Bearer token).
- DELETE bài là ẩn mềm HIDDEN, giữ lịch sử và ảnh. Không xóa dữ liệu giao dịch.
- Mỗi bài tối đa 6 ảnh gồm ảnh bìa. JPEG/PNG, tối đa 5 MB/file, 32 MB/request và 20 megapixel/file. Kiểm tra dữ liệu giải mã thay vì tin MIME hoặc đuôi file.
- Ảnh được thu nhỏ cạnh dài tối đa 1600 px, chuyển JPEG chất lượng 0.82; nền trong suốt thành trắng, không giữ metadata gốc. Chưa tự xoay theo EXIF; ảnh HEIC/WebP/GIF/SVG không được hỗ trợ.
- Tên file UUID do server tạo, không dùng đường dẫn client. Chỉ phục vụ file qua endpoint kiểm tra quyền, không mở trực tiếp thư mục uploads.
- Khóa hàng ITEMS trong transaction khi thay ảnh; CHECK/UNIQUE trong MySQL tiếp tục bảo vệ 6 vị trí và một ảnh bìa. Rollback DB xóa file vừa lưu; xóa metadata thành công mới xóa file cũ. Nếu tiến trình tắt đột ngột giữa ghi file và commit có thể còn file mồ côi; khi vận hành cần đối soát storage/DB và sao lưu cả hai.

## Lưu trữ ảnh

`ImageStorage` tích hợp filesystem cục bộ, mặc định `./uploads`, có thể đổi bằng `UPLOAD_DIRECTORY` trong `.env`. Thư mục uploads không được commit. Không dùng cloud trả phí hoặc yêu cầu cài phần mềm; khi triển khai nhiều instance cần thay bằng storage dùng chung/S3-compatible. Đây chưa phải tích hợp nhà cung cấp cloud.

## Tìm kiếm

`GET /api/v1/items?q=calculus&universityId=1&categoryId=1&tradeType=SALE&minPrice=10000&maxPrice=100000&minCondition=80&page=0&size=20&sort=newest`

- q dùng MATCH(title,description) AGAINST với NATURAL LANGUAGE MODE và chỉ mục `ft_items_content` có sẵn trong SQL.
- Lọc trường/cơ sở/danh mục/môn học/hình thức/khoảng giá/độ mới tối thiểu. Các điều kiện kết hợp AND. categoryId không tự gồm danh mục con.
- page bắt đầu từ 0; size tối đa 50. sort là newest, priceAsc, priceDesc; có itemId làm tiêu chí phụ để thứ tự ổn định.
- FULLTEXT chịu giới hạn token/stopword của MySQL: từ ngắn hoặc stopword có thể không khớp. Không phải tìm chuỗi con; tiếng Việt phụ thuộc collation và bộ tách từ MySQL. Cần kiểm tra bộ dữ liệu thực khi tối ưu tiếp.

## Database và kiểm thử

`database/schema.sql` là bản schema 15 bảng được đưa vào repo để đồng đội có thể tạo database mới. **Không chạy lại toàn bộ file lên database đã có.** Sprint 5 dùng bảng/index sẵn có, không tự sửa schema.

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
python scripts/integration_test.py --mysql 'C:/Program Files/MySQL/MySQL Server 8.0/bin/mysql.exe'
```

Script tích hợp cần MySQL thử nghiệm riêng localhost:13317 (root, không mật khẩu), tạo database `sprint5_test_*`, bộ nhận SMTP cục bộ và backend cổng 18083. Không dùng Gmail thật hoặc ghi database dự án cổng 3306. Kết quả ở `target/integration-results.json`. Không tự cài MySQL hay SMTP.

Frontend thuộc Bình, chưa triển khai trong sprint backend này. Cloud storage, luồng đề xuất trao đổi, chat và chấm sao không thuộc phần code này.

## Kết quả xác nhận ngày 17/10/2026

- Maven: 27 tests, 0 failures, 0 errors; đóng gói JAR thành công.
- Tích hợp HTTP + MySQL + bộ nhận SMTP cục bộ: 16 nhóm kiểm tra đạt, gồm luồng Sprint 4 và Sprint 5.
- Đã thử hai upload 4 ảnh đồng thời lên cùng bài: một request 201, một request 400; sau đó thêm 2 ảnh đủ 6, ảnh thứ 7 bị từ chối.
- Đã kiểm tra sai giá/độ mới/môn học, quyền chủ bài/ADMIN, bài chờ duyệt không bị lộ, FULLTEXT và filter kết hợp, phân trang, chọn/xóa bìa, xóa file sau commit, sửa bài cần duyệt lại, ẩn mềm.
- Môi trường: Java 25 biên dịch release 21, MySQL 8.0.46; chưa xác nhận trực tiếp trên MySQL 8.4. Không gửi email thật, không sửa tài khoản hay bài đăng trong database dự án khi chạy integration test.
