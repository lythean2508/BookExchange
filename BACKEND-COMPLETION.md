# Hoàn thiện backend và API bản đồ — 01/12/2026

Phụ trách backend: **Lý Thế An — 24520001**. Hợp đồng API hiện tại: **OpenAPI 1.7.0** tại `src/main/resources/static/docs/openapi.json`.

## 1. Kết quả rà soát và phần bổ sung

| Phần còn thiếu/vấn đề | Kết quả triển khai |
| --- | --- |
| Admin chưa có API quản lý tài khoản | Danh sách, chi tiết, lọc, ghi chú nội bộ, cảnh báo, khóa/mở khóa và cấp/thu hồi quyền Admin. Không trả hash mật khẩu/OTP. |
| Admin chưa quản lý được dữ liệu danh mục | CRUD trường, cơ sở, môn học và cây danh mục. Kiểm tra trường tham chiếu, tên/mã trùng, chu trình cây; từ chối xóa mục đang được sử dụng. Cơ sở/môn không chuyển sang trường khác; cần tạo mục mới. |
| Thiếu nhật ký quản trị | Ghi nhật ký trong cùng transaction với thay đổi tài khoản, danh mục, điểm cơ sở, kiểm duyệt và thông báo hệ thống. Chỉ Admin đọc; không có endpoint sửa/xóa log. |
| Thiếu thông báo thực tế | Hộp thông báo riêng, đếm chưa đọc, đọc từng thông báo/toàn bộ, cập nhật WebSocket. Tạo thông báo theo kiểm duyệt, giao dịch, đánh giá và xử lý báo cáo. |
| Thiếu gửi thông báo hàng loạt | Admin gửi thông báo trong ứng dụng cho tối đa 1000 tài khoản ACTIVE/lần. `requestId` chống gửi trùng khi retry; không gửi email. |
| Chưa duyệt nhiều bài cùng lúc | Duyệt/từ chối tối đa 20 bài trong một transaction; lỗi bất kỳ làm rollback toàn bộ. |
| Token có thể sống lại sau mở khóa | Thêm phiên bản xác thực theo tài khoản. Token có từ trước lúc khóa/đổi vai trò tiếp tục bị từ chối sau mở khóa; cần đăng nhập mới. |
| Bài của tài khoản bị khóa còn có thể hiển thị | Luồng khóa ẩn bài AVAILABLE/PENDING; truy vấn công khai còn kiểm tra tài khoản ACTIVE. Mở khóa không tự đăng lại bài. |
| Ảnh trong lịch sử trao đổi bị mất quyền đọc sau giữ món | Hai bên của giao dịch được chấp nhận/hoàn tất vẫn được xem bài và ảnh liên quan; người ngoài nhận 404. |
| Ảnh bài đăng phụ thuộc filesystem tạm của Render | Ảnh mới lưu JPEG trong database, giữ nguyên URL API và giới hạn 6 ảnh/bài. Xóa metadata xóa payload bằng FK. Khi khởi động, ảnh cũ còn trên ổ đĩa được sao lưu vào DB; ảnh đã mất trước đó không thể phục hồi chỉ từ metadata. |
| Chat chưa có API upload ảnh | Upload một JPEG/PNG, kiểm tra 5MB/20MP, giải mã và nén lại; lưu ảnh cùng tin nhắn trong một transaction. Chỉ hai người tham gia ACTIVE được gửi; chỉ hai người trong hội thoại được đọc ảnh. |
| Dashboard thiếu dữ liệu theo đề cương | Bổ sung thành viên mới, số/tỷ lệ bài GIVEAWAY và số bài theo ngày, bên cạnh các thống kê hiện có. |
| Health trả lỗi chung khi mất DB | Trả HTTP 503 và trạng thái DOWN, không đưa thông tin kết nối ra response. |

## 2. API quản trị và thông báo

Tất cả `/api/v1/admin/**` yêu cầu JWT có quyền ADMIN đang còn hiệu lực.

| Endpoint | Chức năng |
| --- | --- |
| `GET /api/v1/admin/users?q=&status=&universityId=&page=0&size=20` | Danh sách tài khoản; `size` tối đa 50. |
| `GET /api/v1/admin/users/{id}` | Thông tin và tối đa 20 ghi chú nội bộ gần nhất. |
| `PUT /api/v1/admin/users/{id}/action` | `{ "action": "LOCK"/"UNLOCK"/"WARN", "reason": "..." }`. LOCK/WARN cần lý do. |
| `PUT /api/v1/admin/users/{id}/role` | `{ "role": "MEMBER"/"ADMIN" }`. Không đổi vai trò chính mình. |
| `PUT /api/v1/admin/users/{id}/note` | `{ "note": "..." }`. Retry cùng ghi chú gần nhất của cùng Admin không tạo bản sao. |
| `GET/POST /api/v1/admin/catalog/{resource}` | `resource`: `universities`, `campuses`, `subjects`, `categories`. |
| `GET/PUT/DELETE /api/v1/admin/catalog/{resource}/{id}` | Xem, cập nhật đầy đủ trường ghi hoặc xóa mục chưa được sử dụng. |
| `GET /api/v1/admin/logs?actorId=&action=&page=0&size=20` | Nhật ký Admin. |
| `PUT /api/v1/admin/items/batch/moderation` | `{ "ids": [1,2], "decision": "approve"/"reject", "reasons": [], "note": "..." }`. |
| `POST /api/v1/admin/announcements` | `{ "requestId": "UUID", "title": "...", "message": "...", "userIds": [1,2] }`. Bỏ `userIds` để chọn tất cả ACTIVE trong hạn mức. |
| `GET /api/v1/me/notifications?unread=true&page=0&size=20` | Hộp thông báo của người trong JWT và `unreadCount`. |
| `PUT /api/v1/me/notifications/{id}/read` | Đánh dấu thông báo thuộc chính người gọi. |
| `PUT /api/v1/me/notifications/read-all` | Đánh dấu toàn bộ thông báo của chính người gọi. |

Khóa chỉ áp dụng cho tài khoản ACTIVE; mở khóa không được dùng để bỏ qua xác minh email. Không tự khóa hoặc loại bỏ Admin hoạt động cuối cùng. Ghi chú quản trị không xuất hiện trong hồ sơ công khai.

## 3. API định vị, bản đồ và điểm hẹn

| Endpoint | Quyền và dữ liệu |
| --- | --- |
| `GET /api/v1/maps/config` | Công khai; trả trạng thái cấu hình, không trả API key. |
| `GET /api/v1/maps/campuses?universityId=1` | Công khai; tối đa 200 cơ sở, tọa độ có thể null nếu Admin chưa cấu hình. |
| `GET /api/v1/maps/search?q=UIT&country=vn&limit=5` | Cần JWT; tìm địa chỉ bằng Geoapify. `q`: 3–200 ký tự; `limit`: 1–5. |
| `GET /api/v1/maps/reverse?latitude=10.87&longitude=106.8` | Cần JWT; tra địa chỉ từ tọa độ do người dùng cung cấp. |
| `POST /api/v1/maps/distance` | Cần JWT; body gồm `from` và `to`, mỗi điểm có `latitude`/`longitude`. |
| `PUT /api/v1/admin/catalog/campuses/{id}/location` | Admin đặt `latitude`/`longitude` của cơ sở. |
| `GET /api/v1/exchange-requests/{id}/meeting` | Chỉ hai bên giao dịch, trả tọa độ, địa chỉ, thời gian và phiên bản điểm hẹn. |
| `PUT /api/v1/exchange-requests/{id}/meeting` | Chỉ hai bên ACTIVE; cập nhật khi PENDING/ACCEPTED, trước xác nhận bàn giao. |

Ví dụ cập nhật điểm hẹn lần đầu:

```json
{
  "address": "Điểm hẹn công cộng đã thống nhất",
  "latitude": 10.87,
  "longitude": 106.8,
  "meetingTime": "2030-01-01T10:00:00+07:00",
  "expectedVersion": 0
}
```

Lần sau lấy `version` từ GET rồi gửi vào `expectedVersion`. Nếu bên kia sửa trước, API trả 409 để tránh ghi đè. Khi đã bắt đầu xác nhận bàn giao hoặc giao dịch kết thúc, không cho sửa điểm hẹn. Admin không tham gia cũng không được xem điểm hẹn riêng.

Tọa độ dùng WGS84: vĩ độ [-90,90], kinh độ [-180,180]; từ chối NaN/vô cực. `distanceMeters` là khoảng cách **đường chim bay**, không phải khoảng cách lái xe hoặc ETA. Response điểm bản đồ cung cấp `mapUrl` mở OpenStreetMap và `directionsUrl` mở Google Maps; các link này không cần Geoapify key.

Backend không tự lấy được GPS của thiết bị. Frontend cần xin quyền `navigator.geolocation`, sau đó người dùng chọn/chia sẻ điểm vào API. Không gửi tọa độ liên tục hoặc tự ghi vào hồ sơ. Khi hiển thị kết quả geocoding, giữ attribution và các link nhà cung cấp từ response.

### Cấu hình Geoapify

Code và biến cấu hình đã sẵn sàng. Điền key của project Geoapify vào `.env` backend:

```dotenv
GEOAPIFY_API_KEY=your_geoapify_api_key
```

Khởi động lại bằng `.\run.ps1`. Với Render, đặt cùng biến trong Environment của **backend** rồi deploy phiên bản mới. Không đưa key vào biến `VITE_*` hoặc source frontend.

Thiếu key, backend vẫn khởi động và các API tọa độ/cơ sở/điểm hẹn vẫn hoạt động; riêng search/reverse trả 503 có thông báo rõ ràng. Mã proxy giới hạn 30 yêu cầu/phút/tài khoản, tối đa 2 lần gọi provider/giây và 1000 lần/ngày **trên mỗi instance**, cache 256 truy vấn trong một giờ, timeout và giới hạn dung lượng response. Hạn mức của tài khoản Geoapify vẫn áp dụng riêng.

Tham chiếu: [Geoapify Geocoding](https://apidocs.geoapify.com/docs/geocoding/forward-geocoding/), [Reverse Geocoding](https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/), [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started).

## 4. API ảnh chat và lưu trữ

`POST /api/v1/conversations/{id}/images`: `multipart/form-data`, một trường `file`. API vừa lưu ảnh vừa tạo tin nhắn IMAGE; không gửi thêm một POST messages cho cùng ảnh. `content` của tin nhắn là URL đọc ảnh riêng tư.

`GET /api/v1/conversations/{id}/images/{imageId}`: gửi Bearer token, nhận `image/jpeg`, `Cache-Control: no-store`. Frontend lấy Blob rồi tạo URL xem trước; adapter ảnh hiện có đã nhận diện đường dẫn chat để chỉ gắn token vào origin API tin cậy.

Ảnh bài đăng mới và ảnh chat được lưu trong DB. Các file ảnh cũ còn tồn tại được sao lưu khi backend khởi động; không xóa bản cũ trong bước này. Sao lưu database cần bao gồm các bảng ảnh.

## 5. Migration và triển khai

`BackendSchema` chạy trước kiểm tra schema ứng dụng, khóa theo database để tránh hai instance chạy migration cùng lúc. Script dùng `CREATE TABLE IF NOT EXISTS`, không reset database, không tạo tài khoản thử và không cấp quyền Admin tự động.

- PostgreSQL: `src/main/resources/db/backend-completion-postgres.sql`.
- MySQL: `src/main/resources/db/backend-completion-mysql.sql`.
- Tạo thêm: `ADMIN_LOCKS`, `AUDIT_LOGS`, `USER_ADMIN_NOTES`, `ADMIN_ANNOUNCEMENTS`, `USER_AUTH_VERSIONS`, `CAMPUS_LOCATIONS`, `EXCHANGE_MEETINGS`, `ITEM_IMAGE_CONTENTS`, `CHAT_IMAGES`; bổ sung `REPORT_IMAGES` nếu database cũ còn thiếu.
- PostgreSQL phải dùng `currentSchema=bookexchange`; backend từ chối migration trong schema khác. Các bảng mở rộng bật RLS, không cung cấp quyền đọc trực tiếp cho client Supabase.
- Tài khoản DB cần quyền DDL/schema phù hợp. Nếu quản trị migration thủ công, chạy SQL trên schema/database ứng dụng trước, rồi đặt `DB_EXTENSIONS_ENABLED=false`.
- Muốn dùng bản backend mới trên Render cần commit/push/deploy riêng. Lượt làm backend này không tự cập nhật dịch vụ production.

## 6. Kiểm chứng và phạm vi

Kết quả kiểm thử được ghi ở phần hoàn thiện backend trong `INTEGRATION-REVIEW.md`. Bộ HTTP tích hợp tạo database ngẫu nhiên riêng, dùng SMTP nhận thư local và mock HTTP cho Geoapify; không tạo tài khoản hoặc gửi mail lên production.

Frontend đã nối các API bổ sung vào luồng hoạt động: quản lý tài khoản/vai trò/ghi chú, CRUD trường-cơ sở-môn học-danh mục, tọa độ cơ sở, nhật ký, gửi thông báo, hộp thông báo và trạng thái đã đọc, duyệt nhóm tối đa 20 bài, upload/đọc ảnh chat riêng tư, dashboard và tính khoảng cách. Các route Admin production không còn chuyển sang placeholder. Xem bảng đối chiếu [85 thao tác REST với giao diện](FRONTEND-API-COVERAGE.md). Google OAuth và đề xuất bổ sung danh mục của sinh viên vẫn là chức năng mở rộng chưa có API, ngoài phạm vi lượt tích hợp này.

### Chọn điểm hẹn trên frontend

Vào **Đề xuất & giao dịch → Xem chi tiết kèo → Chọn điểm hẹn**. Tìm địa chỉ qua Geoapify, bấm bản đồ/kéo ghim, chọn tọa độ cơ sở đã được Admin cấu hình, hoặc nhập tọa độ thủ công. Nút **Dùng vị trí hiện tại** chỉ yêu cầu quyền GPS khi người dùng bấm; không tự lấy vị trí. Nút **Tra địa chỉ từ ghim** gọi reverse có chủ đích, không gọi theo từng lần kéo ghim/gõ phím. Nhập địa chỉ, giờ hẹn tương lai rồi lưu; **Chỉ đường đến điểm hẹn đã lưu** mở Google Maps với tọa độ đã lưu, kể cả khi bản nháp chưa lưu đang khác.

Hai bên nhận `MEETING_UPDATED`/`EXCHANGE_UPDATED` qua WebSocket và tải lại dữ liệu liên quan. Bản nháp giữ nguyên phiên bản lúc mở; khi đối tác sửa, nút lưu bị chặn và người dùng chủ động tải bản mới. Chỉ hai bên, ở trạng thái PENDING/ACCEPTED, được sửa. Backend vẫn kiểm tra quyền, trạng thái và `expectedVersion`. Giờ hẹn được gửi ISO có múi giờ và hiển thị theo thiết bị; chuẩn hóa MySQL DATETIME thành UTC trước khi trả JSON để tránh lệch 7 giờ.

Bản đồ Leaflet được tải theo nhu cầu, dùng tile HTTPS OpenStreetMap với attribution hiển thị, không tải hàng loạt/offline. Dịch vụ tile là best-effort; nếu tile/search lỗi, vẫn có cách nhập tọa độ và địa chỉ. Tìm địa chỉ cần key **ở backend**; frontend không nhận key. Tham chiếu: [Leaflet 1.9.4](https://leafletjs.com/reference-1.9.4.html), [chính sách tile OSM](https://operations.osmfoundation.org/policies/tiles/).

Geoapify đã được kiểm thử bằng API key trong `.env` ngày 01/12/2026: tìm Thành phố Hồ Chí Minh, tra ngược tọa độ và tính khoảng cách đều HTTP 200. Các lời gọi có đăng nhập chạy qua backend kiểm thử riêng ở cổng 18084 với fixture/database tách biệt; backend chính cổng 8080 xác nhận `geocodingEnabled=true`. Các nhánh lỗi provider, thiếu key, cache, hạn mức, dung lượng và bảo vệ key cũng đã được kiểm tra bằng server HTTP giả lập local.
