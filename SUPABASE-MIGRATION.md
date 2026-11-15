# Chuyển BookExchange từ Aiven MySQL sang Supabase

Backend có thể kết nối MySQL hoặc PostgreSQL theo `DB_URL`. Frontend tiếp tục gọi API Render hiện tại. Supabase chỉ lưu dữ liệu PostgreSQL. Spring Boot tiếp tục quản lý tài khoản, JWT, OTP và phân quyền.

## Chuẩn bị database đích

1. Script sao chép bên dưới dùng [supabase-schema.sql](database/supabase-schema.sql) để tạo 15 bảng trong schema riêng `bookexchange`. Giữ schema này ngoài danh sách Exposed schemas của Data API.
2. Vào **Connect → Connection string → Session pooler**, lấy host, cổng và user. Dùng chuỗi JDBC dưới đây. Nhập mật khẩu Supabase vào trường `DB_PASSWORD` khi chuyển Render, tách khỏi URL.

```dotenv
DB_URL=jdbc:postgresql://aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres?currentSchema=bookexchange&sslmode=verify-full&sslfactory=org.postgresql.ssl.DefaultJavaSSLFactory
DB_USERNAME=postgres.bzznmekbtmauysjmkpbh
```

Nếu JVM không tin chứng chỉ pooler, tải CA chứng chỉ từ Supabase Dashboard và thay tham số `sslfactory` bằng `sslrootcert=/đường/dẫn/đến/chứng-chỉ`. Trên Render có thể lưu CA dưới dạng Secret File và dùng đường dẫn file trên máy chủ.

## Sao chép dữ liệu

Tạo bản sao lưu MySQL độc lập trước khi chuyển. Script đọc một snapshot nhất quán của 15 bảng trên Aiven và nhập vào schema trống trong một transaction. Script giữ ID, hash mật khẩu, trạng thái giao dịch, tin nhắn, đánh giá và metadata ảnh. Script kiểm tra số dòng từng bảng và đặt lại bộ sinh ID. Nếu có lỗi, dữ liệu nhập bị rollback. Các file ảnh từng lưu trên filesystem Render cần được sao lưu riêng.

Chạy từ thư mục dự án trong PowerShell thường. Script hỏi hai mật khẩu mà không hiển thị ký tự gõ.

```powershell
.\mvnw.cmd -DskipTests package
$publicJdbcUrl = 'jdbc:postgresql://aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres?currentSchema=bookexchange&sslmode=verify-full&sslfactory=org.postgresql.ssl.DefaultJavaSSLFactory'
.\scripts\copy-to-supabase.ps1 -InitializeSchema -TargetUrl $publicJdbcUrl -TargetUser 'postgres.bzznmekbtmauysjmkpbh'
```

Sắp xếp thời điểm dừng ghi dữ liệu trên Aiven khi sao chép lần cuối. Nếu đã chạy SQL khởi tạo trong SQL Editor, bỏ `-InitializeSchema` và dùng schema đích có đủ bảng nhưng chưa có dữ liệu.

## Chuyển backend trên Render

1. Đưa phiên bản có driver PostgreSQL lên Render và kiểm tra backend với Aiven trước.
2. Đặt `APP_DB_MIGRATION_READ_ONLY=true` trong Environment và chọn **Save and deploy**. Khi deploy đã live, các API ghi trả `503`, còn đọc dữ liệu và đăng nhập vẫn hoạt động. Dừng các tác vụ ghi trực tiếp vào Aiven nếu có, rồi chạy bản sao lưu và script sao chép.
3. Sau khi sao chép xong, đổi `DB_URL`, `DB_USERNAME` và `DB_PASSWORD` trong Environment của **bookexchange-api**. Giữ cấu hình JWT, OTP, CORS và Brevo.
4. Khi xác nhận backend đang đọc từ PostgreSQL, bỏ `APP_DB_MIGRATION_READ_ONLY` hoặc đặt thành `false` rồi deploy để mở lại các API ghi.

Mở [Health API](https://bookexchange-api.onrender.com/api/v1/health). Khi `status` và `database` đều là `UP`, dùng tài khoản đã có để xác nhận đăng nhập, tìm kiếm bài đăng và đọc lại lịch sử chat. Nếu bản mới không hoạt động trong lúc kiểm tra, cấu hình lại ba biến kết nối Aiven hoặc quay về bản deploy dùng cấu hình cũ. Lưu ý lượt ghi đã thực hiện trên Supabase trước khi quay lại không tự đồng bộ về Aiven.

[Tài liệu kết nối Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)
