# Backend online cho frontend

Base URL: `https://bookexchange-api.onrender.com`.
Swagger: `https://bookexchange-api.onrender.com/docs/index.html`.

Frontend Vite đặt `VITE_API_BASE_URL=https://bookexchange-api.onrender.com`.
Backend cho phép origin `http://localhost:5173` và `http://127.0.0.1:5173` qua cấu hình Render.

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
Database online ban đầu chưa có tài khoản test. Tài khoản local không tự đồng bộ lên Aiven.
Ảnh đang lưu filesystem của container; cần storage bền vững bên ngoài trước khi dùng với dữ liệu cần lưu lâu dài.
