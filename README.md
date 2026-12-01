# BookExchange — Đồ án 1 UIT

BookExchange là nền tảng C2C để sinh viên tặng, đổi hoặc bán lại giáo trình và đồ dùng học tập. Kho mã chứa backend Java 21/Spring Boot và giao diện React/Vite của Bình tại [`frontend/`](frontend/). Backend hỗ trợ PostgreSQL và MySQL; trình duyệt gọi REST API và dùng WebSocket cho tin nhắn.

## Bản tích hợp UniPass — 30/11/2026

Chạy `.\run.ps1` từ thư mục gốc để build giao diện và khởi động backend. Mở **http://localhost:8080/** cho giao diện; Swagger vẫn ở `/docs/index.html`. Cần Java 21 và Node 24. Dockerfile build frontend rồi đóng gói vào Spring Boot để deploy chung một dịch vụ Render; máy local không cần Docker.

Nguồn giao diện: [repository UniPass của Bình](https://github.com/nguyenhuybinh370/UniPass), commit `be4f3dd`. Xem [kiểm tra chi tiết và giới hạn tích hợp](INTEGRATION-REVIEW.md), [hướng dẫn phát triển frontend](frontend/README.md). Production mặc định gọi API cùng origin và tắt dữ liệu mock. Không đưa mật khẩu database hay khóa gửi mail vào frontend.

| Thành viên | MSSV | Phụ trách |
| --- | --- | --- |
| Lý Thế An | 24520001 | Backend, thiết kế dữ liệu và triển khai API |
| Nguyễn Huy Bình | 24520197 | Thiết kế giao diện và tích hợp frontend theo phân công đề cương |

## Hoàn thiện backend và API bản đồ — 01/12/2026

OpenAPI **1.7.0** bổ sung quản lý tài khoản/danh mục, nhật ký Admin, thông báo thực tế và gửi hàng loạt có chống trùng, duyệt bài theo nhóm, upload ảnh chat và API định vị/điểm hẹn. Ảnh bài đăng mới được lưu trong database; migration cộng thêm tự chạy khi khởi động. Xem [hướng dẫn backend, map và cấu hình Geoapify](BACKEND-COMPLETION.md).

Điền `GEOAPIFY_API_KEY` trong `.env` backend để bật tìm địa chỉ/tra ngược. Không có key, backend và các API tọa độ/điểm hẹn vẫn hoạt động. Khởi động lại `.\run.ps1`, mở `/docs/index.html` để thử hợp đồng API mới.

### Đăng nhập Google và ảnh đại diện

- Trong Google Auth Platform, tạo OAuth client loại **Web application**. Thêm địa chỉ trang frontend vào **Authorized JavaScript origins**. Bản Render dùng `https://bookexchange-api.onrender.com`. Với máy local, thêm origin thực tế của frontend, ví dụ `http://localhost:8080` hoặc `http://localhost:5173`. Luồng popup dùng Client ID, không cần Client Secret hay Redirect URI. Nếu ứng dụng OAuth đang ở chế độ Testing, thêm các tài khoản cần thử trong **Audience**. [Hướng dẫn cấu hình Google](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid)
- Đặt `GOOGLE_CLIENT_ID` trong `.env` backend để chạy local, hoặc trong **Environment** của dịch vụ Render rồi deploy.
- Người mới có thể chọn Google từ trang **Đăng ký** hoặc **Đăng nhập**, điền tên, MSSV, trường và cơ sở. Gmail và địa chỉ Google Workspace đã xác minh được đăng nhập ngay. Với địa chỉ email bên ngoài Google, nhập OTP rồi chọn Google để đăng nhập. Nếu đã có tài khoản UniPass cùng email, đăng nhập vào tài khoản đó và liên kết trong **Hồ sơ & bảo mật**.
- Trong **Hồ sơ & bảo mật → Ảnh đại diện**, chọn JPEG/PNG tối đa 5 MB. Ảnh hiển thị công khai và lưu trong database. Khi backend khởi động, migration bổ sung `user_google_accounts` và `user_avatars` trong schema `bookexchange` trên Supabase.

**Chọn điểm hẹn trên giao diện:** đăng nhập → **Đề xuất & giao dịch** → **Xem chi tiết kèo** → **Chọn điểm hẹn**. Tìm địa chỉ tại Việt Nam, thả/kéo ghim, dùng GPS khi bạn cấp quyền hoặc nhập tọa độ; nhập địa chỉ và giờ hẹn tương lai rồi **Lưu điểm hẹn**. Hai bên xem cùng điểm đã lưu và bấm **Chỉ đường đến điểm hẹn đã lưu** để mở Google Maps. Chỉ sửa trước khi một bên xác nhận bàn giao; giao diện báo xung đột nếu đối tác vừa cập nhật. Key Geoapify chỉ nằm ở backend.

Các API bổ sung đã có giao diện thật: Admin quản lý tài khoản/ghi chú/vai trò, bốn nhóm danh mục và tọa độ cơ sở, nhật ký, duyệt nhóm, gửi thông báo; chuông thông báo có lọc/đánh dấu đã đọc; chat có upload ảnh riêng tư; điểm hẹn có tính khoảng cách. Xem [đối chiếu 85 thao tác REST với màn hình](FRONTEND-API-COVERAGE.md).

Kiểm chứng mới nhất: 27 kiểm thử frontend, 63 nhóm tích hợp MySQL và 14 nhóm kiểm chứng trình duyệt/lưu dữ liệu trên database riêng đạt; trước đó 67 kiểm thử Java và 63 nhóm tích hợp PostgreSQL đạt. Các kết quả chi tiết nằm trong [biên bản tích hợp](INTEGRATION-REVIEW.md).

## Tiến độ Sprint 1–8

Các mốc dưới đây theo đề cương năm 2026. Bảng ghi kết quả của nhóm ở giai đoạn thiết kế và phần backend có thể đối chiếu trong kho mã.

| Sprint | Thời gian | Nội dung và kết quả |
| --- | --- | --- |
| **1 · Khảo sát yêu cầu** | 09/09–18/09 | Khảo sát nhu cầu trao đổi giáo trình và đồ dùng học tập. Xác định tác nhân, phạm vi, chức năng chính, sơ đồ Use Case và Activity Diagram. |
| **2 · Đặc tả hệ thống** | 18/09–25/09 | Thiết kế kiến trúc client–server và REST API. Xây dựng ERD, Data Dictionary và đặc tả các ca sử dụng chính. Cấu trúc bảng được thể hiện trong [schema MySQL](database/schema.sql). |
| **3 · Kết nối cơ sở dữ liệu** | 25/09–30/09 | Khởi tạo backend Spring Boot, kết nối MySQL qua JDBC và kiểm tra kết nối bằng `GET /api/v1/health`. |
| **4 · Xác thực và hồ sơ** | 30/09–10/10 | Đăng ký, xác minh email và đặt lại mật khẩu bằng OTP. Đăng nhập bằng JWT, phân quyền MEMBER/ADMIN, quản lý hồ sơ và đọc điểm uy tín. [Kết quả Sprint 4](SPRINT4-RESULTS.md) |
| **5 · Bài đăng và tìm kiếm** | 10/10–24/10 | Đăng bài Tặng/Đổi/Bán, gắn môn học, tải tối đa 6 ảnh và chọn ảnh bìa. Admin duyệt bài. Tìm kiếm FULLTEXT, lọc và phân trang. [Hướng dẫn Sprint 5](SPRINT5.md) |
| **6 · Đề xuất và tin nhắn** | 24/10–07/11 | Gửi, chấp nhận, từ chối hoặc hủy đề xuất. Giữ món khi chấp nhận. Hội thoại riêng, lịch sử tin, trạng thái đã đọc và cập nhật qua WebSocket. [Hướng dẫn Sprint 6](SPRINT6.md) |
| **7 · Hoàn tất giao dịch và quản trị** | 07/11–21/11 | Hai bên xác nhận hoàn tất rồi mới đánh giá đối tác. Điểm uy tín là trung bình số sao đã nhận. Hỗ trợ báo cáo bài hoặc người dùng, xử lý báo cáo và thống kê Admin. [Hướng dẫn Sprint 7](SPRINT7.md) |
| **8 · Kiểm thử và tối ưu backend** | 21/11–05/12 | Kiểm thử giao dịch, phân quyền API và chat. Chuẩn hóa văn bản tiếng Việt, kiểm tra đầu vào và loại bỏ truy vấn lặp ở danh sách bài đăng, đề xuất, hội thoại và tin nhắn. [Kết quả và cách kiểm tra Sprint 8](SPRINT8.md) |

## Dùng ứng dụng online

Backend chạy trên Render và gửi OTP qua Brevo HTTPS. Xem [cấu hình PostgreSQL trên Supabase](DEPLOYMENT.md#cơ-sở-dữ-liệu-trên-supabase), [Swagger online](https://bookexchange-api.onrender.com/docs/index.html), [OpenAPI JSON](https://bookexchange-api.onrender.com/docs/openapi.json) và [Health API](https://bookexchange-api.onrender.com/api/v1/health).

Bình có thể đặt biến sau trong `.env` của frontend Vite:

```dotenv
VITE_API_BASE_URL=https://bookexchange-api.onrender.com
```

Vite mặc định chạy ở `http://localhost:5173`. Nếu đổi cổng hoặc deploy frontend sang tên miền khác, thêm đúng origin vào `CORS_ORIGINS` của backend. Nhiều origin ngăn cách bằng dấu phẩy và không kèm đường dẫn.

Mỗi môi trường có dữ liệu và tài khoản riêng khi dùng database khác nhau. Ảnh bài đăng hiện lưu trên filesystem của backend. Trên Render, ảnh có thể mất khi container được thay thế. Xem [cấu hình triển khai](DEPLOYMENT.md) và [cấu hình gửi OTP](MAIL-SETUP.md).

## Chạy trên máy

Yêu cầu JDK 21, Node 24 và MySQL 8 hoặc PostgreSQL đã có schema tương ứng. Dự án đã có Maven Wrapper. Các lệnh dưới đây chạy trong PowerShell tại thư mục `bookexchange`.

1. Nếu MySQL local chưa có bảng ứng dụng, mở [database/schema.sql](database/schema.sql) trong MySQL Workbench và chạy một lần để tạo `student_exchange`. Với database đã khởi tạo, dùng schema hiện có.
2. Nếu chưa có `.env`, chạy `Copy-Item .env.example .env`. Điền URL, tên người dùng, mật khẩu MySQL, hai khóa ngẫu nhiên riêng cho `JWT_SECRET` và `OTP_SECRET` (ít nhất 32 byte mỗi khóa), cùng `SMTP_USERNAME` và `SMTP_PASSWORD`. Theo mẫu Gmail, `SMTP_PASSWORD` là App Password. Giữ `.env` ngoài Git.
3. Chạy lệnh sau:

   ```powershell
   .\run.ps1
   ```

   Script bật profile `local`, kiểm tra SMTP, bổ sung vai trò MEMBER/ADMIN, trường UIT và cơ sở chính nếu còn thiếu. Script dùng dữ liệu thật của database đã chọn; tài khoản được tạo qua đăng ký.

4. Mở [Health API local](http://localhost:8080/api/v1/health). Khi thấy `status` và `database` đều là `UP`, mở [Swagger local](http://localhost:8080/docs/index.html).

Nếu PowerShell chặn script, chạy `powershell -ExecutionPolicy Bypass -File .\run.ps1` để áp dụng cho tiến trình chạy script. Nếu khởi động thất bại, kiểm tra MySQL đang chạy, thông tin trong `.env`, Gmail App Password và cổng SMTP 587. Xem [hướng dẫn mail](MAIL-SETUP.md).

## Thử API trên Swagger hoặc Postman

1. Chạy `POST /api/v1/auth/register`. Dùng email nhận được thư và ID trường/cơ sở có trong database đang test. Render mặc định cho phép email cá nhân và email trường; cả hai đều phải xác minh OTP.
2. Chạy `POST /api/v1/auth/verify-email` với mã trong hộp thư, rồi gọi `POST /api/v1/auth/login` bằng JSON có `email` và `password`.
3. Sao chép `accessToken` vào nút **Authorize** của Swagger, chỉ dán token. Khi gọi từ frontend, gửi header `Authorization: Bearer <accessToken>`. Các endpoint dưới `/api/v1/admin/` yêu cầu tài khoản ADMIN.

| Nghiệp vụ | Endpoint bắt đầu |
| --- | --- |
| Hồ sơ và uy tín cá nhân | `GET /api/v1/me`, `GET /api/v1/me/reputation` |
| Bài đăng và danh mục dùng khi đăng | `GET /api/v1/items`, `POST /api/v1/items`, `GET /api/v1/item-catalog` |
| Đề xuất và hoàn tất giao dịch | `POST /api/v1/items/{itemId}/exchange-requests`, `PUT /api/v1/exchange-requests/{requestId}/completion` |
| Tin nhắn | `GET /api/v1/me/conversations`, WebSocket `/ws/chat` |
| Đánh giá | `POST /api/v1/exchange-requests/{requestId}/reviews`, `GET /api/v1/users/{userId}/reviews` |
| Báo cáo và quản trị | `POST /api/v1/reports`, `GET /api/v1/admin/reports`, `GET /api/v1/admin/dashboard` |

Swagger thử được REST. Luồng xác thực WebSocket nằm trong [hướng dẫn Sprint 6](SPRINT6.md). Để thử bằng Postman, import [đặc tả OpenAPI](src/main/resources/static/docs/openapi.json) hoặc collection [Sprint 4](postman/Sprint4.postman_collection.json) và [Sprint 6](postman/Sprint6.postman_collection.json). Đặt `baseUrl` trong collection thành `http://localhost:8080` hoặc `https://bookexchange-api.onrender.com`. **Try it out → Execute** gọi API thật trên môi trường đã chọn.

## Build và kiểm thử

```powershell
.\mvnw.cmd test
.\mvnw.cmd package
```

Khi chốt Sprint 7, 42 bài kiểm thử Maven và 32 nhóm kiểm tra tích hợp trên MySQL 8.0.46 cục bộ đã đạt. Bộ tích hợp dùng MySQL thử nghiệm riêng tại `127.0.0.1:13317`, tạo database ngẫu nhiên và nhận email qua SMTP cục bộ. Xem cách chạy trong [SPRINT6.md](SPRINT6.md#6-kiểm-chứng) và các ca nghiệp vụ mới trong [SPRINT7.md](SPRINT7.md#kiểm-thử).

Sprint 8 bổ sung kiểm thử đầu vào, bảo mật chat và giới hạn số truy vấn. Bộ tích hợp hỗ trợ PostgreSQL qua `--psql`, tạo database mới với schema Supabase và dùng SMTP cục bộ. Xem lệnh chạy, kết quả và số đo hiệu năng trong [SPRINT8.md](SPRINT8.md).

### Ảnh bằng chứng báo cáo

Báo cáo vi phạm hỗ trợ FormData kèm tối đa 6 ảnh, 5 MB/file. Xem [hợp đồng API cho frontend và migration database](REPORT_IMAGES.md). Với database hiện có, chạy migration trước khi dùng backend mới.
