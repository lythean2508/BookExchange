# Sprint 8 Kiểm thử và tối ưu backend

Lý Thế An, MSSV 24520001. Thời gian theo đề cương từ 21/11 đến 05/12/2026. Phần backend gồm kiểm thử luồng giao dịch, validation và chuẩn hóa dữ liệu, phân quyền API, bảo mật chat, cùng tối ưu truy vấn. Backend online dùng PostgreSQL trên Supabase, schema `bookexchange`.

## Nội dung đã triển khai

### Validation và chuẩn hóa văn bản

`InputText.clean` loại bỏ khoảng trắng đầu cuối, chuẩn hóa Unicode về NFC và từ chối NUL, ký tự điều khiển không hợp lệ và surrogate rời. Tiếng Việt dạng tổ hợp được lưu thống nhất. Xuống dòng, tab và emoji hợp lệ tiếp tục dùng được trong nội dung văn bản.

Áp dụng tại các request đăng ký, hồ sơ, bài đăng, đề xuất, đánh giá, báo cáo, ghi chú kiểm duyệt, tin nhắn và từ khóa tìm kiếm. Các ràng buộc độ dài, trường bắt buộc, giá tiền, độ mới, thời điểm hẹn và URL ảnh tiếp tục kiểm tra sau khi chuẩn hóa. Password được xử lý bởi quy tắc mật khẩu hiện có.

Văn bản nghiệp vụ được trả dưới dạng JSON. Frontend hiển thị nội dung bằng text hoặc cơ chế escape mặc định của React. Khi hỗ trợ HTML định dạng, frontend cần sanitization theo danh sách thẻ cho phép trước khi render HTML.

### Phân quyền và bảo mật chat

Kiểm thử Guest, MEMBER, ADMIN và người ngoài giao dịch. Bài chờ duyệt chỉ được đọc bởi chủ bài hoặc Admin. Thông tin kiểm duyệt nội bộ được giới hạn trong phản hồi phù hợp. Chat kiểm tra tư cách thành viên hội thoại trước khi đọc lịch sử, gửi tin và cập nhật đã đọc. ADMIN ngoài hội thoại cũng nhận `404`.

Danh tính người gửi được lấy từ JWT. Request thêm `senderId` hoặc `conversationId` không thay đổi người gửi hay hội thoại trên URL. WebSocket kiểm tra lại JWT trước khi phát nội dung, chỉ gửi cho hai bên và chỉ phát sau khi transaction commit. Kiểm thử bổ sung trường hợp JWT bị thu hồi, gửi binary và gửi lại frame AUTH sau khi xác thực.

### Tối ưu truy vấn

Các danh sách tải dữ liệu theo trang thay cho gọi lại API chi tiết cho từng dòng. Ảnh được lấy theo nhóm ID của trang. Hội thoại và đề xuất dùng JOIN với các dữ liệu cần hiển thị. Lịch sử chat lấy trực tiếp tối đa `size + 1` tin để tính `hasMore` và con trỏ.

| Truy vấn nghiệp vụ cho trang 50 dòng | Trước Sprint 8 | Sau Sprint 8 |
| --- | --- | --- |
| Bài đăng có ảnh | 102 | 3 |
| Hàng đợi duyệt bài Admin | 102 | 3 |
| Danh sách đề xuất | 102 đến 152, tùy có món đối ứng | 2 |
| Hộp thư hội thoại | 202 | 2 |
| Lịch sử tin nhắn | 52 | 2 |

Các số trên đếm lời gọi JDBC trong service, bao gồm đếm tổng khi có phân trang. Xác thực JWT có truy vấn riêng. Với trang bài đăng trống, backend chỉ cần hai truy vấn. Kết quả, phân quyền, thứ tự, ảnh, trường null và con trỏ được kiểm tra hồi quy. Các thay đổi dùng schema hiện có.

## Bộ kiểm thử Sprint 8

| Nhóm | Nội dung kiểm tra |
| --- | --- |
| Đầu vào | Giới hạn độ dài và tiền, điều kiện sản phẩm, trường/cơ sở/môn học, NUL, Unicode lỗi và tham số lọc |
| Văn bản | Tiếng Việt NFC, xuống dòng, emoji và nội dung literal qua API |
| Quyền API | Guest nhận 401, MEMBER vào API Admin nhận 403, tài nguyên riêng trả 404, truy vấn tham số hóa |
| Chat | Người ngoài kể cả ADMIN không đọc/gửi/đánh dấu đã đọc, danh tính lấy từ JWT, URL ảnh hợp lệ |
| Giao dịch | Xác nhận hai phía, gọi lại an toàn, trạng thái cuối và đánh giá một lần |
| Đồng thời | Hủy và xác nhận đầu tiên cạnh tranh vẫn cho trạng thái món đồ và giao dịch nhất quán |
| Phân trang | 60 bài có ảnh, hộp thư 50 dòng, 66 tin qua con trỏ và trạng thái đã đọc |
| Hiệu năng | Ghi p50/p95 của API local với 12 mẫu sau warm-up, cùng EXPLAIN của truy vấn tin nhắn trên PostgreSQL |

`InputTextTests`, `QueryBudgetTests` và `RealtimeTests` kiểm tra các lỗi hồi quy cụ thể. `scripts/sprint8_checks.py` chạy cùng các luồng Sprint 4 đến 7 trong bộ tích hợp.

## Kết quả kiểm tra ngày 21 tháng 11 năm 2026

Build `mvnw.cmd -o verify` đạt 52 kiểm thử, không lỗi và không bỏ qua. Bộ tích hợp trên PostgreSQL 17.5 và MySQL 8.0.46 đều đạt 40 nhóm mỗi hệ quản trị, gồm 32 nhóm hồi quy Sprint 4 đến 7 và 8 nhóm Sprint 8. Database thử nghiệm được tạo riêng, email đi qua SMTP sink cục bộ.

| API local sau warm-up | Số mẫu | p50 ms | p95 ms |
| --- | --- | --- | --- |
| Tìm kiếm 1 bài | 12 | 29.65 | 47.21 |
| Tìm kiếm 50 bài kèm ảnh | 12 | 26.03 | 44.75 |
| Hộp thư 50 hội thoại | 12 | 29.09 | 43.78 |
| Lịch sử 50 tin nhắn | 12 | 19.16 | 34.98 |

Fixture hiệu năng có 60 bài kèm metadata ảnh, 60 hội thoại bổ sung và 66 tin trong một hội thoại. EXPLAIN xác nhận truy vấn lịch sử tin sử dụng `ix_messages_conversation` với điều kiện theo `conversation_id` và `message_id`. p95 của 12 mẫu là mẫu lớn nhất theo cách tính nearest rank. Chưa có số đo đối chứng về latency trước thay đổi hoặc số đo tải trên Render.

## Chạy kiểm thử

Từ thư mục `bookexchange` trong PowerShell, chạy:

```powershell
.\mvnw.cmd -o verify
```

Lệnh `verify` build JAR và chạy kiểm thử Maven. Bỏ `-o` khi cần tải dependency lần đầu.

Với PostgreSQL thử nghiệm tại `127.0.0.1:15433`, user `postgres` và xác thực trust trên loopback:

```powershell
python scripts/integration_test.py --psql "C:\duong-dan\psql.exe" --pg-port 15433
```

Bộ tích hợp tạo database tên ngẫu nhiên `bookexchange_test_*`, dùng `database/supabase-schema.sql`, chạy backend ở `127.0.0.1:18083` và SMTP sink cục bộ. Dữ liệu test được giữ trong database riêng để đối chiếu. Dừng backend và SMTP sink sau khi kết thúc, kể cả khi có assertion thất bại. Cần cổng 18083 còn trống.

Với MySQL thử nghiệm tại `127.0.0.1:13317`, root và mật khẩu trống, có thể dùng chế độ tương thích hiện có:

```powershell
python scripts/integration_test.py --mysql "C:\duong-dan\mysql.exe"
```

Kết quả chi tiết được ghi vào `target/integration-results.json`; số đo hiệu năng vào `target/sprint8-performance.json`. EXPLAIN phản ánh dữ liệu và thống kê của database thử nghiệm. Số đo local dùng để kiểm tra phiên bản, cần đo riêng trên môi trường triển khai khi đánh giá tải thực tế.

## Bàn giao cho frontend

Bình tiếp tục dùng các endpoint và cấu trúc response hiện có. Khi kiểm tra dữ liệu không hợp lệ, form hiển thị lỗi `400`; với `409`, tải lại trạng thái giao dịch. Sau khi reconnect WebSocket, dùng API lịch sử cùng `afterId` để tải bù tin nhắn.

Phần của Bình theo đề cương gồm responsive trên mobile, tablet, desktop, kiểm thử UX và tối ưu tải trang/ảnh. Việc nghiệm thu giao diện cần chạy trên repository frontend và trình duyệt thực tế.
