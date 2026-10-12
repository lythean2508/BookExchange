# Sprint 4 — Kết quả triển khai và kiểm thử

Sinh viên: **Lý Thế An**. Ngày kiểm tra: **03/10/2026**.

## Phạm vi backend

- Đăng ký MEMBER, xác minh email trường bằng OTP, đăng nhập JWT.
- Yêu cầu gửi lại mã, quên/đặt lại mật khẩu và đổi mật khẩu khi đăng nhập.
- Xem/sửa hồ sơ cá nhân, kiểm tra campus thuộc trường, đọc điểm uy tín và số đánh giá.
- Phân quyền MEMBER/ADMIN; tài khoản bị khóa và JWT trước khi đổi mật khẩu bị từ chối.
- Kiểm tra chính xác tên miền theo từng trường qua `STUDENT_EMAIL_DOMAINS`.
- Giới hạn 30 request POST xác thực/IP/15 phút; trả HTTP 429 và `Retry-After`.
- API `/api/v1`, lỗi JSON cho 400/401/403, cấu hình thông tin đăng nhập database bằng biến môi trường.
- Bộ request Postman để kiểm tra độc lập với React.

## Kết quả

| Hạng mục | Kết quả |
|---|---|
| Maven test | 21 tests, 0 failures, 0 errors |
| Đóng gói Spring Boot JAR | Thành công |
| Kiểm thử tích hợp HTTP + MySQL + SMTP cục bộ | 12 nhóm kiểm tra thành công |
| Khởi động, chặn truy cập ẩn danh | Đạt |
| Từ chối email khác trường/campus khác trường | Đạt |
| Đăng ký, lưu OTP dạng HMAC, gửi email | Đạt |
| Xác minh một lần, đăng nhập sau xác minh | Đạt |
| Hồ sơ và uy tín cơ bản | Đạt |
| Đổi/reset mật khẩu vô hiệu hóa JWT cũ | Đạt |
| Nhập sai OTP vô hiệu hóa mã và ghi nhận trong transaction | Đạt |
| SMTP lỗi: rollback cả tài khoản và OTP | Đạt |
| Tài khoản bị khóa không dùng lại được JWT | Đạt |
| Chặn vượt hạn mức HTTP | Đạt |

Môi trường kiểm tra: Java 25 (biên dịch release 21), Spring Boot 4.1.1, MySQL **8.0.46**. Chưa chạy xác nhận trực tiếp trên MySQL 8.4. Dữ liệu thử được tạo ở MySQL riêng cổng 13317; không sửa database dự án ở cổng 3306. Email chỉ được nhận bởi SMTP thử nghiệm nội bộ, không chuyển ra ngoài.

Kết quả máy đọc được: `target/integration-results.json`. Script tái hiện: `scripts/integration_test.py`. Cách cấu hình/chạy và hợp đồng API: `README.md`.

## Giới hạn còn lại

- Chưa có giao diện React và kiểm thử tích hợp với frontend của Bình.
- Cần điền tài khoản MySQL, khóa JWT/OTP, tên miền email đúng theo ID trường và SMTP thực tế trước khi sử dụng. Chưa xác nhận gửi thư qua nhà cung cấp SMTP bên ngoài.
- Điểm uy tín đang đọc từ database; tạo đánh giá và tính lại điểm sau giao dịch thuộc sprint sau.
- Rate limiter lưu trong RAM của một tiến trình; khi triển khai nhiều instance cần giới hạn chung tại gateway hoặc kho lưu trữ dùng chung.
- Chưa có refresh token hoặc thu hồi riêng từng phiên đăng nhập. Đăng xuất frontend bằng xóa token; đổi mật khẩu thu hồi toàn bộ token cũ.
- Chưa triển khai API quản trị nghiệp vụ; hiện có quy tắc bảo vệ `/api/v1/admin/**`.
