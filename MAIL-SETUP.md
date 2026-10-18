# Gửi OTP ở local và Render

## Local

Chạy `./run.ps1` như trước. `.env` chứa Gmail và App Password, dùng SMTP. Nếu cần khai báo rõ, đặt `MAIL_PROVIDER=SMTP`.
Không copy nguyên `.env` local lên Render vì chứa cấu hình localhost và profile phát triển.

## Render — Brevo qua HTTPS

1. Tạo tài khoản Free tại https://www.brevo.com/ và hoàn tất xác minh tài khoản theo yêu cầu của Brevo.
2. Vào Settings > Senders, Domains, IPs > Senders > Add a sender. Tên gửi: BookExchange. Email gửi: hộp thư bạn sở hữu. Xác minh bằng mã nhận trong hộp thư.
3. Nếu dùng Gmail làm địa chỉ gửi, Brevo có thể thay miền gửi thành `brevosend.com`; nên dùng miền riêng đã xác thực khi vận hành chính thức. Không tự khai báo miền UIT vì không quản lý DNS của trường.
4. Vào SMTP & API > API Keys, tạo API key. Dùng API key, không dùng SMTP key hay Gmail App Password.
5. Render > bookexchange-api > Environment: thêm các biến sau, giữ bí mật API key:

```properties
MAIL_PROVIDER=BREVO
BREVO_API_KEY=<API key của Brevo>
MAIL_FROM=<email gửi đã xác minh trong Brevo>
MAIL_SENDER_NAME=BookExchange
```

6. Chọn Save and deploy. Không bật `spring.mail.test-connection` cho Render vì đó là kiểm tra SMTP, không phải HTTPS.
7. Trong Swagger, gọi đăng ký với email người nhận thật, mã sinh viên chưa dùng, `universityId=1`, `campusId=1`. Kiểm tra hộp thư và thư rác; xác minh OTP, rồi đăng nhập lấy JWT.

Tài khoản Brevo có thể cần được duyệt quyền gửi transactional email. API chấp nhận email không bảo đảm email đã vào inbox; kiểm tra Transactional logs nếu chưa nhận được. Gói Free hiện giới hạn 300 email/ngày, cần kiểm tra lại giới hạn trong tài khoản.

## Xử lý lỗi

- Thiếu key/địa chỉ gửi: HTTP 503 với thông báo chưa cấu hình OTP; API khác vẫn chạy.
- Lỗi nhà cung cấp, timeout hoặc hết hạn mức: HTTP 503; không trả lỗi thô chứa dữ liệu từ Brevo cho client.
- Mail lỗi khi đăng ký: transaction rollback tài khoản và OTP. Khi gửi lại, rollback bảo toàn OTP hiện tại.
- Không tự retry request gửi mail: timeout có thể xảy ra sau khi nhà cung cấp đã nhận thư. Người dùng dùng API gửi lại theo cooldown hiện có.
- OTP 6 số, 10 phút, chỉ lưu HMAC trong DB; tài khoản vẫn PENDING_VERIFICATION đến khi xác minh. Không ghi OTP ra log, không tạo endpoint đọc OTP.
- HTTPS dùng endpoint cố định `https://api.brevo.com/v3/smtp/email`, timeout kết nối 5 giây, đọc 10 giây, không theo redirect.

## Kiểm thử

`./mvnw.cmd package` kiểm tra hợp đồng HTTPS bằng HTTP mock, lỗi nhà cung cấp/timeout và SMTP local.
`scripts/integration_test.py` dùng database MySQL thử nghiệm riêng và bộ nhận SMTP chỉ trên localhost, không gửi thư ra ngoài.

Tài liệu chính thức:
- https://developers.brevo.com/docs/send-a-transactional-email
- https://help.brevo.com/hc/en-us/articles/208836149-Create-a-new-sender-From-name-and-From-email
- https://help.brevo.com/hc/en-us/articles/16045394674066-Troubleshooting-Domain-authentication
