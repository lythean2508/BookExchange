# Backend online cho frontend

Trước khi deploy phiên bản hỗ trợ ảnh bằng chứng báo cáo, chạy
`database/migrations/report-images-postgres.sql` trong Supabase SQL Editor.
Migration bổ sung bảng riêng tư `bookexchange.report_images` và giữ dữ liệu cũ.
Xem [hướng dẫn ảnh báo cáo và FormData cho frontend](REPORT_IMAGES.md).

Base URL: `https://bookexchange-api.onrender.com`.
Swagger: `https://bookexchange-api.onrender.com/docs/index.html`.

Frontend Vite đặt `VITE_API_BASE_URL=https://bookexchange-api.onrender.com`.
Backend cho phép origin `http://localhost:5173` và `http://127.0.0.1:5173` qua cấu hình Render.

## Cơ sở dữ liệu trên Supabase

Khi tạo database mới, chạy [supabase-schema.sql](database/supabase-schema.sql) một lần trong SQL Editor, sau đó chạy [supabase-seed.sql](database/supabase-seed.sql) để thêm vai trò và danh mục UIT. Database bắt đầu với bảng tài khoản và bài đăng trống.

Trong **Render → bookexchange-api → Environment**, cấu hình ba biến kết nối. URL dưới đây dùng chứng chỉ CA công khai được đóng gói trong Docker image và xác thực cả chứng chỉ lẫn hostname.

```dotenv
DB_URL=jdbc:postgresql://aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres?currentSchema=bookexchange&sslmode=verify-full&sslrootcert=/app/supabase-ca.crt
DB_USERNAME=postgres.bzznmekbtmauysjmkpbh
DB_PASSWORD=<mật khẩu database của project Supabase>
```

Trong **Render → bookexchange-api → Settings**, chọn nhánh `main`, đặt **Dockerfile Path** thành `./Dockerfile` và **Auto-Deploy** thành **On Commit**. Dockerfile trong repo đóng gói ứng dụng và chứng chỉ CA. Profile `render` dùng Conscrypt với TLS 1.3 cho kết nối PostgreSQL và yêu cầu `sslmode=verify-full` cùng đường dẫn `sslrootcert` trong `DB_URL`.

Khi khởi động, Hikari thử lại kết nối PostgreSQL trong cửa sổ 90 giây nếu Supavisor tạm ngắt kết nối. Driver giới hạn mỗi lần kết nối ở 20 giây. Nếu hết thời gian thử mà vẫn lỗi, xem log khởi động trên Render để kiểm tra Supabase và cấu hình kết nối. Log `BUILD SUCCESS` chỉ xác nhận bước build đã hoàn thành.

Giữ các biến JWT, OTP, CORS và Brevo. Sau khi triển khai, kiểm tra [Health API](https://bookexchange-api.onrender.com/api/v1/health), danh mục trường và URL kết nối PostgreSQL trong log khởi động. Khi cần cập nhật CA, lấy chứng chỉ mới từ **Supabase → Database → Settings**.

## Đăng ký và đăng nhập

Trên Render, mặc định cho phép cả email cá nhân (Gmail, Outlook...) và email trường.
Có thể đặt `ALLOW_PERSONAL_EMAIL=false` để chỉ cho phép các tên miền trong `STUDENT_EMAIL_DOMAINS`.
Ngoài Render, mặc định giữ chế độ email trường; đặt `ALLOW_PERSONAL_EMAIL=true` để cho phép email cá nhân.

- Email vẫn phải hợp lệ, duy nhất; trường/cơ sở và mã sinh viên vẫn phải hợp lệ theo quy tắc hiện có.
- Đăng ký luôn tạo tài khoản `PENDING_VERIFICATION`; chỉ đăng nhập sau khi xác minh OTP thành công.
- Xác minh email chứng minh quyền truy cập hộp thư, không tự xác minh tư cách sinh viên.
- `POST /api/v1/auth/login` nhận `{ "email": "email đã đăng ký", "password": "mật khẩu" }`.
- Thành công trả `accessToken`; các API bảo vệ dùng header `Authorization: Bearer <accessToken>`.

## Phần chưa hoàn thiện trên môi trường online

Đã tích hợp Brevo HTTPS API cho Render và giữ SMTP cho local. Cần thêm `BREVO_API_KEY` và `MAIL_FROM` đã xác minh trước khi gửi OTP online được. Xem [hướng dẫn mail](MAIL-SETUP.md).
Database Supabase mới chỉ có dữ liệu danh mục. Có thể đăng ký tài khoản mới qua Swagger.
Ảnh đang lưu filesystem của container; cần storage bền vững bên ngoài trước khi dùng với dữ liệu cần lưu lâu dài.
