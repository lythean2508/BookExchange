# BookExchange — Sprint 3, 4, 5 & 6 (Lý Thế An)

Sprint 6 bổ sung đề xuất Tặng/Đổi/Bán, chấp nhận/từ chối/hủy, giữ món và chat riêng hai người qua REST + WebSocket. Xem [hướng dẫn Sprint 6 và tích hợp frontend](SPRINT6.md). Xác nhận hoàn tất hai phía và đánh giá thuộc Sprint 7. Swagger gồm 35 operation; OpenAPI và Postman được cập nhật cùng mã nguồn.

Sprint 5 đã bổ sung bài đăng, tối đa 6 ảnh/bài và FULLTEXT. Xem [hướng dẫn Sprint 5](SPRINT5.md). Schema khởi tạo mới: `database/schema.sql`; không chạy lại trên database đang dùng.

Phần backend theo bảng phân công trang 8 của đề cương: kết nối MySQL, đăng ký/đăng nhập, JWT và Spring Security, hồ sơ cá nhân và điểm uy tín cơ bản. Giao diện React và quản lý danh mục thuộc phần Nguyễn Huy Bình, chưa triển khai trong thư mục này.

## Chuẩn bị và chạy

### Chạy nhanh với `.env`

Project đã có `.env` cục bộ chứa cấu hình MySQL và hai khóa JWT/OTP riêng. File này được loại khỏi Git. Mẫu chia sẻ là `.env.example` (không chứa mật khẩu thật).

Trong terminal tại thư mục `bookexchange`, chạy:

```powershell
.\run.ps1
```

Script nạp `.env` vào tiến trình hiện tại, thay cả biến mẫu cũ như `DB_USERNAME=ten_user_mysql`, rồi chạy Maven. Nếu PowerShell chặn script, dùng `powershell -ExecutionPolicy Bypass -File .\run.ps1` (chỉ áp dụng cho tiến trình đó).

Spring Boot cũng đọc `.env` qua `spring.config.import` khi chạy từ thư mục project. Tuy nhiên, khi chạy Maven trực tiếp, biến môi trường có sẵn được ưu tiên hơn `.env`; dùng `run.ps1` để tránh cấu hình mẫu còn lưu trong terminal. Định dạng file là `KEY=value`, không bọc giá trị trong dấu nháy, không dùng chú thích cùng dòng hoặc giá trị nhiều dòng.

`run.ps1` bật profile `local`, bind backend vào 127.0.0.1, bật kiểm tra kết nối/xác thực SMTP khi khởi động và tự seed các vai trò MEMBER/ADMIN, trường UIT, cơ sở chính còn thiếu. Không tạo tài khoản, không đổi mật khẩu và không xóa dữ liệu. Seed tra tên trường và cơ sở, không giả định ID=1. Chạy một backend local tại một thời điểm.

Chỉ cần điền `SMTP_USERNAME` (Gmail của bạn) và `SMTP_PASSWORD` (App Password) trong `.env`. Script tự đặt MAIL_FROM cùng Gmail, bỏ khoảng trắng trong App Password, bật SMTP AUTH và bắt buộc STARTTLS. Các giá trị mặc định đã chuyển sang smtp.gmail.com:587. Không cài phần mềm SMTP riêng. Kiểm tra kết nối lúc khởi động không gửi thư; khi bạn bấm đăng ký/quên mật khẩu thì ứng dụng mới gửi OTP.

Chế độ local cho phép email @gmail.com để test; trường/campus vẫn phải tồn tại và khớp nhau. Swagger tự điền Gmail và ID đã seed qua endpoint chỉ có ở local `/docs/local-defaults`. File OpenAPI tải về vẫn là đặc tả tĩnh. Khi triển khai, không bật profile local và phải cấu hình STUDENT_EMAIL_DOMAINS; ngoại lệ Gmail sẽ bị tắt.

Sau khi chạy thành công, mở http://localhost:8080/docs/index.html, Register → xem Gmail nhận OTP → Verify → Login → Authorize. Nếu đã đăng ký, dùng gửi lại mã hoặc Login thay vì đăng ký lại. Nếu startup báo lỗi mail, kiểm tra App Password và kết nối đến cổng 587; nếu Access denied MySQL thì kiểm tra DB_USERNAME/DB_PASSWORD.

- Java 21 trở lên; dùng Maven Wrapper có sẵn.
- MySQL 8 đã chạy `ansql.sql`, database `student_exchange`, đủ hai vai trò MEMBER và ADMIN. **Không chạy lại script tạo bảng trên database đã khởi tạo.**
- SMTP để nhận OTP. Có thể dùng Mailpit chạy cục bộ ở cổng 1025 (giao diện xem thư ở 8025), hoặc SMTP của nhà cung cấp email.
- Cần dữ liệu UNIVERSITIES và CAMPUSES trước khi đăng ký. ID trong ví dụ là minh họa; lấy ID thật từ database. Profile local tự bổ sung trường UIT và cơ sở chính khi thiếu.

Mở PowerShell ở thư mục `bookexchange`, đặt biến môi trường rồi chạy:

```powershell
$env:DB_USERNAME = 'ten_user_mysql'
$env:DB_PASSWORD = 'mat_khau_mysql'
$env:DB_URL = 'jdbc:mysql://localhost:3306/student_exchange?connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true'
# Sinh hai khóa khác nhau, không ghi khóa lên Git.
$env:JWT_SECRET = [Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
$env:OTP_SECRET = [Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
# Thay 1 bằng university_id thật; điền tên miền email sinh viên đã xác nhận.
$env:STUDENT_EMAIL_DOMAINS = '1=student.test'
$env:SMTP_HOST = 'localhost'
$env:SMTP_PORT = '1025'
$env:MAIL_FROM = 'noreply@bookexchange.local'
.\mvnw.cmd spring-boot:run
```

Khi dùng SMTP ngoài máy: đặt thêm `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_AUTH=true`, `SMTP_STARTTLS=true` và cổng phù hợp nhà cung cấp. Những khóa ngẫu nhiên trên chỉ dùng cho phiên phát triển: cần lưu khóa cố định trong cấu hình bí mật khi triển khai; thay khóa làm token/OTP cũ mất hiệu lực.

Server mặc định: `http://localhost:8080`. Frontend được CORS cho phép: `http://localhost:5173`; thay bằng biến `CORS_ORIGINS` (nhiều origin ngăn cách bằng dấu phẩy). Không dùng cookie cho phiên đăng nhập: truyền Bearer token trong header.

Ứng dụng kiểm tra kết nối và các bảng/cột cần cho xác thực khi khởi động, không tạo hay sửa schema. Dùng JDBC với SQL tham số hóa để khớp database có sẵn. Cấu hình Hibernate `validate` vẫn được giữ, nhưng JDBC có bước kiểm tra schema riêng vì chưa có entity JPA.

## API cho frontend

### Tài liệu Swagger / OpenAPI

Sau khi cấu hình môi trường và chạy backend, mở **http://localhost:8080/docs/index.html**.

- Đặc tả OpenAPI 3.0.3: `src/main/resources/static/docs/openapi.json`, phục vụ tại `/docs/openapi.json`. Có thể import file JSON vào Postman hoặc Swagger Editor.
- Tài liệu gồm 11 API Sprint 4, request/response, validation, lỗi nghiệp vụ và Bearer JWT. Đây là đặc tả tĩnh được đối chiếu với controller/DTO hiện tại; khi sửa API cần cập nhật file này.
- Chạy Login, sao chép `accessToken`, bấm **Authorize**, dán token không có tiền tố `Bearer`. Sau đổi/reset mật khẩu cần Login và Authorize lại.
- **Try it out → Execute** gọi API thật trên backend đang phục vụ tài liệu. Điền email, ID trường/campus và OTP thật; ví dụ trong tài liệu không phải dữ liệu được tạo sẵn.
- Trang tài liệu và file JSON công khai; quyền truy cập các API nghiệp vụ giữ nguyên. UI tải JavaScript/CSS từ CDN nên cần Internet. Token không lưu qua lần tải lại trang; tắt dịch vụ validator trực tuyến.
- Trang Swagger UI dùng cách nhúng được mô tả trong [tài liệu cài đặt chính thức](https://swagger.io/docs/open-source-tools/swagger-ui/usage/installation/). Không bổ sung dependency Springdoc vào backend. Trong profile local, UI thay ví dụ bằng Gmail và ID thực lấy từ database.

| Method | URL | Nội dung / quyền |
|---|---|---|
| GET | `/api/v1/health` | Công khai; kiểm tra kết nối MySQL |
| POST | `/api/v1/auth/register` | Công khai; đăng ký MEMBER, gửi OTP |
| POST | `/api/v1/auth/verify-email` | Công khai; xác minh email |
| POST | `/api/v1/auth/resend-verification` | Công khai; gửi lại OTP |
| POST | `/api/v1/auth/login` | Công khai; cấp JWT 1 giờ |
| POST | `/api/v1/auth/forgot-password` | Công khai; yêu cầu OTP khôi phục |
| POST | `/api/v1/auth/reset-password` | Công khai; đổi mật khẩu bằng OTP |
| GET | `/api/v1/me` | Bearer token; hồ sơ của chính người dùng |
| PUT | `/api/v1/me` | Bearer token; thay thông tin hồ sơ |
| POST | `/api/v1/me/change-password` | Bearer token; đổi mật khẩu |
| GET | `/api/v1/me/reputation` | Bearer token; điểm uy tín, số đánh giá |

Tất cả `/api/v1/admin/**` yêu cầu ADMIN; sprint này chưa cung cấp endpoint quản trị nghiệp vụ. Không nhận `role`, `status`, `trustScore`, `userId` từ form đăng ký/cập nhật.

Body đăng ký:

```json
{"email":"an@student.test","password":"Password123!","fullName":"Lý Thế An","studentCode":"24520001","universityId":1,"campusId":null}
```

Xác minh: `{"email":"an@student.test","otp":"123456"}` (lấy mã thật trong email).

Đăng nhập: `{"email":"an@student.test","password":"Password123!"}`.

Kết quả đăng nhập: `{"accessToken":"...","tokenType":"Bearer","expiresIn":3600}`.

Gửi lại mã / quên mật khẩu: `{"email":"an@student.test"}`.

Đặt lại mật khẩu: `{"email":"an@student.test","otp":"123456","newPassword":"NewPassword123!"}`.

Cập nhật hồ sơ (PUT thay toàn bộ những trường này; null xóa giá trị tùy chọn):

```json
{"fullName":"Lý Thế An","phone":"0901234567","avatar":null,"campusId":null}
```

Đổi mật khẩu: `{"currentPassword":"Password123!","newPassword":"NewPassword123!"}`.

Mọi request có JSON dùng `Content-Type: application/json`. Các API bảo vệ dùng `Authorization: Bearer <accessToken>`.

Ví dụ gọi hồ sơ bằng PowerShell sau khi đăng nhập:

```powershell
$body = @{ email='an@student.test'; password='Password123!' } | ConvertTo-Json
$session = Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/v1/auth/login' -ContentType 'application/json' -Body $body
Invoke-RestMethod -Uri 'http://localhost:8080/api/v1/me' -Headers @{ Authorization="Bearer $($session.accessToken)" }
```

Lỗi nghiệp vụ trả JSON `message`; lỗi validation có thêm `errors` gồm `field`, `message`. HTTP 400: dữ liệu/mã sai; 401: mật khẩu/token sai; 403: chưa xác minh, bị khóa hoặc thiếu quyền; 409: dữ liệu trùng; 503: SMTP chưa hoạt động. Lỗi 401/403 của Spring Security cũng trả JSON `message`. JSON sai định dạng trả 400. Vượt hạn mức trả 429 kèm header `Retry-After` (giây).

## Quy tắc đang áp dụng

- Mật khẩu BCrypt, ít nhất 10 ký tự, tối đa 72 byte UTF-8.
- Tài khoản mới là MEMBER/PENDING_VERIFICATION; chỉ đăng nhập sau xác minh email. Email phải khớp chính xác tên miền của trường trong `STUDENT_EMAIL_DOMAINS`. Ví dụ `1=student.test,alumni.test;2=other.test`. Đây là tên miền minh họa; thay bằng tên miền thật trước khi đăng ký. Trường chưa cấu hình trả 503; tên miền sai trả 400.
- OTP 6 số, có hiệu lực 10 phút, chỉ lưu HMAC-SHA256. Một mã hiện hành/email/mục đích. Yêu cầu gửi lại trong 60 giây không gửi thư mới.
- **Nhập sai OTP một lần sẽ vô hiệu hóa mã đó.** Cần yêu cầu mã mới sau khoảng chờ; đây là cách giới hạn dò mã với schema hiện có, không cần thêm cột số lần thử. Mã sai được thay bằng digest ngẫu nhiên và giữ hàng để không vượt khoảng chờ gửi lại.
- Xác minh/reset dùng transaction và khóa hàng để tránh dùng OTP hai lần. Lỗi gửi thư làm rollback dữ liệu của request.
- JWT có issuer, thời hạn và dấu kiểm tra theo hash mật khẩu. Mỗi request kiểm tra tài khoản còn ACTIVE, vai trò còn đúng và mật khẩu chưa đổi; đổi/reset mật khẩu vô hiệu hóa token cũ.
- Điểm uy tín ban đầu `0.00`, trả giá trị `USERS.trust_score` và số đánh giá từ REVIEWS. Công thức tính điểm sau giao dịch thuộc sprint 7; chưa triển khai việc tạo đánh giá hoặc tính lại điểm.
- Trường và mã sinh viên không đổi qua API hồ sơ; campus phải thuộc trường hiện tại. API không trả hash mật khẩu/OTP.

## Kiểm thử

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```

Kiểm thử tự động dùng mock, không cần thông tin đăng nhập MySQL/SMTP: JWT, vô hiệu hóa khi đổi mật khẩu/khóa tài khoản, chữ ký/issuer, trạng thái đăng nhập, giới hạn BCrypt, OTP hết hạn/đúng, và phân quyền HTTP MEMBER/ADMIN.

Kiểm tra thực tế với database: chạy server → health → đăng ký → nhận OTP → xác minh → đăng nhập → xem/sửa hồ sơ → đổi mật khẩu → kiểm tra token cũ nhận 401 → đăng nhập lại → quên/reset mật khẩu. SMTP phải chạy để làm các bước gửi mã.

Trước khi đưa lên Internet cần HTTPS và giới hạn tần suất IP ở reverse proxy/API gateway, đặc biệt login/register/OTP. Đã giới hạn chung 30 POST `/api/v1/auth/**` mỗi IP/15 phút, lưu trong RAM, tối đa 10.000 IP. Hạn mức tính cả request thành công và thất bại; khởi động lại sẽ đặt lại. IP lấy từ kết nối trực tiếp, không tin header do client tự gửi; khi chạy sau proxy cần cấu hình hạn mức ở proxy để tránh gom toàn bộ người dùng vào một IP. Hiện chưa có refresh token, logout phía server hoặc rate limiter phân tán; logout frontend bằng cách xóa access token. Không dùng một tài khoản ADMIN mặc định hay mật khẩu hardcode.


## Kiểm thử tích hợp Sprint 4

Đã bổ sung `scripts/integration_test.py`: dùng MySQL thử nghiệm riêng tại `127.0.0.1:13317`, tạo database tên ngẫu nhiên `sprint4_test_*`, khởi chạy JAR trên cổng 18083 và tự tạo bộ nhận SMTP cục bộ không chuyển tiếp email. Script không dùng MySQL cổng 3306, không xóa database và giữ dữ liệu thử để xem lại. Không chạy vào hệ thống dữ liệu thật. Cần Python 3 và MySQL thử nghiệm đang chạy (root không mật khẩu, chỉ bind localhost).

```powershell
.\mvnw.cmd package
python scripts/integration_test.py --schema 'C:/Users/AN/Desktop/DA1/ansql.sql' --mysql 'C:/Program Files/MySQL/MySQL Server 8.0/bin/mysql.exe'
```

Kết quả tại `target/integration-results.json`, log server tại `target/integration-server.log`. Máy đã kiểm tra dùng MySQL 8.0.46; chưa xác nhận trực tiếp trên MySQL 8.4. Không thay đổi schema 15 bảng đang có.

## Dùng Postman khi chưa có React

Import `postman/Sprint4.postman_collection.json`. Đặt `baseUrl`, `email`, `universityId`, `campusId` theo môi trường của bạn. Chạy Register, lấy OTP từ hộp thư SMTP rồi điền biến `otp`, chạy Verify và Login. Login tự lưu `accessToken` để gọi Profile/Reputation. Sau Change password hoặc Reset password, cập nhật biến `password` rồi Login lại. Có thể để `campusId` bằng `null`.

Thứ tự thử: Health → Register → Verify → Login → Profile → Update profile → Reputation → Change password → Login → Forgot password → cập nhật OTP → Reset password → Login. Các URL cũ `/api/auth`, `/api/users/me` đã chuyển sang `/api/v1/auth`, `/api/v1/me`.
