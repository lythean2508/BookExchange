# Đối chiếu API và giao diện UniPass

Cập nhật 01/12/2026. Đối chiếu **85 thao tác REST** trong OpenAPI 1.7.0 với các luồng frontend đang được route production sử dụng. WebSocket `/ws/chat` bổ sung sự kiện chat, điểm hẹn và thông báo.

Tất cả request dùng axiosClient/JWT; các ảnh riêng tư dùng Blob có xác thực. Endpoint danh mục được giới hạn bốn resource theo backend. Các trang Admin không còn chuyển sang placeholder khi tắt mock.

Bảng này mô tả đường gọi và nơi thao tác trong mã nguồn; không khẳng định mọi thao tác xóa/cấp quyền đã được bấm trên dữ liệu thật. Kiểm chứng trình duyệt chỉ dùng fixture/database tách biệt.

| Phương thức | Endpoint | Giao diện sử dụng |
| --- | --- | --- |
| GET | `/api/v1/health` | Admin → Tổng quan → Kiểm tra kết nối |
| POST | `/api/v1/auth/register` | Đăng ký / Đăng nhập / Xác minh OTP / Quên và đặt lại mật khẩu |
| POST | `/api/v1/auth/login` | Đăng ký / Đăng nhập / Xác minh OTP / Quên và đặt lại mật khẩu |
| POST | `/api/v1/auth/verify-email` | Đăng ký / Đăng nhập / Xác minh OTP / Quên và đặt lại mật khẩu |
| POST | `/api/v1/auth/resend-verification` | Đăng ký / Đăng nhập / Xác minh OTP / Quên và đặt lại mật khẩu |
| POST | `/api/v1/auth/forgot-password` | Đăng ký / Đăng nhập / Xác minh OTP / Quên và đặt lại mật khẩu |
| POST | `/api/v1/auth/reset-password` | Đăng ký / Đăng nhập / Xác minh OTP / Quên và đặt lại mật khẩu |
| GET | `/api/v1/me` | Hồ sơ & bảo mật → Hồ sơ, đổi mật khẩu, uy tín |
| PUT | `/api/v1/me` | Hồ sơ & bảo mật → Hồ sơ, đổi mật khẩu, uy tín |
| POST | `/api/v1/me/change-password` | Hồ sơ & bảo mật → Hồ sơ, đổi mật khẩu, uy tín |
| GET | `/api/v1/me/reputation` | Hồ sơ & bảo mật → Hồ sơ, đổi mật khẩu, uy tín |
| POST | `/api/v1/items` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| GET | `/api/v1/items` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| GET | `/api/v1/items/{id}` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| PUT | `/api/v1/items/{id}` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| DELETE | `/api/v1/items/{id}` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| GET | `/api/v1/me/items` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| GET | `/api/v1/admin/items` | Admin → Duyệt tin đăng → Từng bài / Duyệt nhóm / Từ chối nhóm |
| POST | `/api/v1/items/{id}/images` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| DELETE | `/api/v1/items/{id}/images/{imageId}` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| PUT | `/api/v1/items/{id}/images/{imageId}/thumbnail` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| GET | `/api/v1/items/{id}/images/{imageId}/content` | Chợ đồ / Chi tiết bài / Bài của tôi / Đăng-Sửa-Ẩn / Ảnh, chọn bìa |
| PUT | `/api/v1/admin/items/{id}/moderation` | Admin → Duyệt tin đăng → Từng bài / Duyệt nhóm / Từ chối nhóm |
| GET | `/api/v1/item-catalog` | Đăng ký; Bộ lọc và form đăng/sửa bài → Danh mục thật |
| POST | `/api/v1/items/{itemId}/exchange-requests` | Chi tiết bài → Gửi đề xuất nhận/đổi/mua |
| GET | `/api/v1/me/exchange-requests` | Đề xuất & giao dịch; hàng đợi đề xuất trên bài của tôi |
| GET | `/api/v1/exchange-requests/{requestId}` | Đề xuất & giao dịch → Chi tiết, Chấp nhận, Từ chối, Hủy, Xác nhận bàn giao |
| PUT | `/api/v1/exchange-requests/{requestId}/decision` | Đề xuất & giao dịch → Chi tiết, Chấp nhận, Từ chối, Hủy, Xác nhận bàn giao |
| PUT | `/api/v1/exchange-requests/{requestId}/cancellation` | Đề xuất & giao dịch → Chi tiết, Chấp nhận, Từ chối, Hủy, Xác nhận bàn giao |
| POST | `/api/v1/conversations` | Tin nhắn → Hội thoại → Lịch sử, gửi TEXT/ảnh, đọc ảnh riêng tư và đánh dấu đã đọc |
| GET | `/api/v1/me/conversations` | Tin nhắn → Hội thoại → Lịch sử, gửi TEXT/ảnh, đọc ảnh riêng tư và đánh dấu đã đọc |
| GET | `/api/v1/conversations/{conversationId}` | Tin nhắn → Hội thoại → Lịch sử, gửi TEXT/ảnh, đọc ảnh riêng tư và đánh dấu đã đọc |
| GET | `/api/v1/conversations/{conversationId}/messages` | Tin nhắn → Hội thoại → Lịch sử, gửi TEXT/ảnh, đọc ảnh riêng tư và đánh dấu đã đọc |
| POST | `/api/v1/conversations/{conversationId}/messages` | Tin nhắn → Hội thoại → Lịch sử, gửi TEXT/ảnh, đọc ảnh riêng tư và đánh dấu đã đọc |
| PUT | `/api/v1/conversations/{conversationId}/read-receipt` | Tin nhắn → Hội thoại → Lịch sử, gửi TEXT/ảnh, đọc ảnh riêng tư và đánh dấu đã đọc |
| PUT | `/api/v1/exchange-requests/{requestId}/completion` | Đề xuất & giao dịch → Chi tiết, Chấp nhận, Từ chối, Hủy, Xác nhận bàn giao |
| POST | `/api/v1/exchange-requests/{requestId}/reviews` | Giao dịch hoàn tất → Đánh giá đối tác |
| GET | `/api/v1/users/{userId}/reviews` | Hồ sơ công khai → Uy tín và danh sách đánh giá |
| POST | `/api/v1/reports` | Báo cáo vi phạm trên bài/hồ sơ; Báo cáo đã gửi; ảnh bằng chứng qua ApiImage |
| GET | `/api/v1/me/reports` | Báo cáo vi phạm trên bài/hồ sơ; Báo cáo đã gửi; ảnh bằng chứng qua ApiImage |
| GET | `/api/v1/admin/reports` | Admin → Báo cáo vi phạm → Ảnh bằng chứng / Xử lý |
| PUT | `/api/v1/admin/reports/{reportId}/moderation` | Admin → Báo cáo vi phạm → Ảnh bằng chứng / Xử lý |
| GET | `/api/v1/admin/dashboard` | Admin → Tổng quan → Chỉ số, tỷ lệ, biểu đồ theo ngày/học phần |
| GET | `/api/v1/reports/{reportId}/images/{imageId}` | Báo cáo vi phạm trên bài/hồ sơ; Báo cáo đã gửi; ảnh bằng chứng qua ApiImage |
| GET | `/api/v1/admin/users` | Admin → Quản lý người dùng → Chi tiết → Trạng thái, Vai trò, Ghi chú |
| GET | `/api/v1/admin/users/{id}` | Admin → Quản lý người dùng → Chi tiết → Trạng thái, Vai trò, Ghi chú |
| PUT | `/api/v1/admin/users/{id}/action` | Admin → Quản lý người dùng → Chi tiết → Trạng thái, Vai trò, Ghi chú |
| PUT | `/api/v1/admin/users/{id}/role` | Admin → Quản lý người dùng → Chi tiết → Trạng thái, Vai trò, Ghi chú |
| PUT | `/api/v1/admin/users/{id}/note` | Admin → Quản lý người dùng → Chi tiết → Trạng thái, Vai trò, Ghi chú |
| GET | `/api/v1/admin/logs` | Admin → Nhật ký hệ thống → Lọc / phân trang |
| GET | `/api/v1/admin/catalog/universities` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| POST | `/api/v1/admin/catalog/universities` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| GET | `/api/v1/admin/catalog/universities/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| PUT | `/api/v1/admin/catalog/universities/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| DELETE | `/api/v1/admin/catalog/universities/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| GET | `/api/v1/admin/catalog/campuses` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| POST | `/api/v1/admin/catalog/campuses` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| GET | `/api/v1/admin/catalog/campuses/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| PUT | `/api/v1/admin/catalog/campuses/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| DELETE | `/api/v1/admin/catalog/campuses/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| GET | `/api/v1/admin/catalog/subjects` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| POST | `/api/v1/admin/catalog/subjects` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| GET | `/api/v1/admin/catalog/subjects/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| PUT | `/api/v1/admin/catalog/subjects/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| DELETE | `/api/v1/admin/catalog/subjects/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| GET | `/api/v1/admin/catalog/categories` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| POST | `/api/v1/admin/catalog/categories` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| GET | `/api/v1/admin/catalog/categories/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| PUT | `/api/v1/admin/catalog/categories/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| DELETE | `/api/v1/admin/catalog/categories/{id}` | Admin → Danh mục → Trường / Cơ sở / Môn học / Danh mục → Thêm, Sửa, Xóa |
| GET | `/api/v1/me/notifications` | Chuông thông báo (sinh viên và Admin) → Tất cả / Chưa đọc / Đọc tất cả |
| PUT | `/api/v1/me/notifications/{id}/read` | Chuông thông báo (sinh viên và Admin) → Tất cả / Chưa đọc / Đọc tất cả |
| PUT | `/api/v1/me/notifications/read-all` | Chuông thông báo (sinh viên và Admin) → Tất cả / Chưa đọc / Đọc tất cả |
| POST | `/api/v1/admin/announcements` | Admin → Tổng quan → Gửi thông báo → Xem lại và gửi |
| GET | `/api/v1/maps/config` | Chọn điểm hẹn / Tọa độ cơ sở → Tìm địa chỉ, chọn ghim, tra ngược |
| GET | `/api/v1/maps/search` | Chọn điểm hẹn / Tọa độ cơ sở → Tìm địa chỉ, chọn ghim, tra ngược |
| GET | `/api/v1/maps/reverse` | Chọn điểm hẹn / Tọa độ cơ sở → Tìm địa chỉ, chọn ghim, tra ngược |
| POST | `/api/v1/maps/distance` | Chi tiết giao dịch → Điểm hẹn → Tính khoảng cách |
| GET | `/api/v1/maps/campuses` | Chọn điểm hẹn → Chọn nhanh cơ sở; Admin → Tọa độ cơ sở |
| PUT | `/api/v1/admin/catalog/campuses/{id}/location` | Admin → Danh mục → Cơ sở → Tọa độ |
| GET | `/api/v1/exchange-requests/{id}/meeting` | Đề xuất & giao dịch → Chi tiết → Chọn/Sửa điểm hẹn, chỉ đường |
| PUT | `/api/v1/exchange-requests/{id}/meeting` | Đề xuất & giao dịch → Chi tiết → Chọn/Sửa điểm hẹn, chỉ đường |
| POST | `/api/v1/conversations/{id}/images` | Tin nhắn → Hội thoại → Lịch sử, gửi TEXT/ảnh, đọc ảnh riêng tư và đánh dấu đã đọc |
| GET | `/api/v1/conversations/{id}/images/{imageId}` | Tin nhắn → Hội thoại → Lịch sử, gửi TEXT/ảnh, đọc ảnh riêng tư và đánh dấu đã đọc |
| PUT | `/api/v1/admin/items/batch/moderation` | Admin → Duyệt tin đăng → Từng bài / Duyệt nhóm / Từ chối nhóm |

## Kiểm thử lượt tích hợp

- Build production và kiểm tra TypeScript thành công; 27 kiểm thử frontend đạt.
- Trình duyệt: tạo cả bốn nhóm danh mục; cập nhật trường; lưu/tải lại tọa độ cơ sở; ghi chú và nhắc nhở; nhật ký; duyệt hai bài theo nhóm; gửi thông báo đến một fixture; đọc từng/toàn bộ/lọc chưa đọc; thông báo mở đúng giao dịch; tính khoảng cách; gửi ảnh chat rồi tải lại trang; MEMBER bị chặn vào Admin.
- Ảnh chat được xác minh là JPEG từ API có JWT, hiển thị bằng Blob và còn nguyên sau tải lại.
- Form Admin 390×844 không tràn ngang; console không có lỗi.
- Không lấy GPS thật, gửi email hoặc thay đổi dữ liệu Render/Supabase/database chính khi kiểm thử. Xóa danh mục và thay đổi quyền có bước xác nhận trên UI, ngoài kiểm tra quyền/trạng thái của backend.
- Kết quả chi tiết local: `target/frontend-all-api-ui-results.json`, `target/all-api-frontend-tests.log`.
- Chạy lại bộ HTTP tích hợp với bản đóng gói mới: 63 nhóm MySQL đạt trên database riêng; kết quả ở `target/integration-results.json`. Backend chính cổng 8080 đã khởi động bằng `run.ps1 -SkipFrontend`, health UP.
