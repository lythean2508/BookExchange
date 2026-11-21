# Sprint 7 — Hoàn tất giao dịch, uy tín, báo cáo và thống kê

**Backend:** Lý Thế An. **Thời gian theo đề cương:** 07/11–21/11/2026.

Chạy `.\run.ps1` trong thư mục backend và mở [Swagger cục bộ](http://localhost:8080/docs/index.html). Có thể tải [OpenAPI JSON](src/main/resources/static/docs/openapi.json) để gửi Bình hoặc import vào công cụ kiểm thử. Backend dùng các bảng `EXCHANGE_REQUESTS`, `ITEMS`, `REVIEWS`, `USERS`, `REPORTS` và `SUBJECTS` đã có trong MySQL.

## API cho frontend

Tất cả đường dẫn dưới đây bắt đầu bằng `/api/v1` và cần `Authorization: Bearer <accessToken>`. Các đường dẫn `/admin/**` yêu cầu vai trò `ADMIN`.

| Method | Đường dẫn                                   | Dữ liệu và kết quả                                                                                          |
| ------ | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| PUT    | `/exchange-requests/{requestId}/completion` | Không có body. Trả `200` kèm chi tiết đề xuất và trạng thái mới.                                            |
| POST   | `/exchange-requests/{requestId}/reviews`    | `{"rating":5,"comment":"Trao đổi đúng hẹn."}` → `201`. Nhận xét có thể bỏ trống.                            |
| GET    | `/users/{userId}/reviews?page=0&size=20`    | Điểm uy tín và danh sách đánh giá nhận được, mới nhất trước.                                                |
| POST   | `/reports`                                  | `{"targetType":"ITEM","targetId":12,"reason":"SPAM","description":"Bài đăng lặp quảng cáo."}` → `201/OPEN`. |
| GET    | `/me/reports`                               | Báo cáo do tài khoản hiện tại gửi. Lọc theo `status`, có phân trang.                                        |
| GET    | `/admin/reports`                            | Hàng đợi báo cáo. Lọc theo `status` và `targetType`, có phân trang.                                         |
| PUT    | `/admin/reports/{reportId}/moderation`      | `{"status":"RESOLVED","adminNote":"Đã kiểm tra nội dung."}` → `200`.                                        |
| GET    | `/admin/dashboard?days=30&top=10`           | Thống kê tổng quan và danh sách môn học phổ biến.                                                           |

Các danh sách dùng `page` bắt đầu từ 0 và `size` từ 1 đến 50. Lỗi trả `{"message":"..."}`. Khi gặp `409`, tải lại tài nguyên để đồng bộ trạng thái.

## Thử luồng giao dịch trên Swagger

1. Chuẩn bị hai tài khoản đã xác minh và một bài đã được Admin duyệt. Người gửi tạo đề xuất, chủ bài chấp nhận. Với giao dịch đổi ngang, chọn thêm món đối ứng của người gửi.
2. Dán token của một bên vào **Authorize** rồi gọi `PUT /exchange-requests/{requestId}/completion`. Đề xuất chuyển sang `SENDER_CONFIRMED` hoặc `RECEIVER_CONFIRMED`, món vẫn là `RESERVED`.
3. Đổi sang token của bên còn lại và gọi endpoint trên. Đề xuất và các món liên quan chuyển sang `COMPLETED`, đề xuất có `completedAt`. Gọi lại vẫn giữ nguyên kết quả. Không hủy được sau khi một bên đã xác nhận.
4. Mỗi bên có thể gửi một đánh giá từ 1 đến 5 sao cho đối tác sau khi hoàn tất. Backend lấy người đánh giá từ JWT và tự xác định người nhận. Điểm uy tín là trung bình số sao đã nhận, làm tròn hai chữ số. Ví dụ, nhận 5, 3 và 3 sao thì điểm là 3.67. Xem điểm của mình qua `GET /me/reputation`.

Khi xác nhận thay đổi trạng thái, backend phát `EXCHANGE_UPDATED` qua WebSocket hiện có cho hai người tham gia sau khi transaction đã lưu thành công.

## Báo cáo vi phạm và dashboard

- `targetType` là `ITEM` hoặc `USER`. Người dùng có thể báo cáo bài khả dụng, bài trong giao dịch đã được chấp nhận của mình hoặc một tài khoản đang hoạt động. Không tự báo cáo mình hoặc bài mình đăng. Một người chỉ có một báo cáo chưa đóng trên cùng đối tượng. Các lý do gồm `SPAM`, `FRAUD`, `NO_SHOW`, `COPYRIGHT`, `INAPPROPRIATE`, `OTHER`.
- Admin có thể chuyển `OPEN` sang `IN_REVIEW` hoặc xử lý trực tiếp. `RESOLVED` và `DISMISSED` là trạng thái cuối, cần ghi chú. Ghi chú chỉ trả cho Admin. Xử lý báo cáo cập nhật hồ sơ báo cáo.
- Dashboard đếm bài mới và đề xuất theo thời điểm tạo trong `days` ngày gần nhất (1–90). Tỷ lệ thành công là số đề xuất `COMPLETED` chia tổng đề xuất tạo trong cùng kỳ, nhân 100 và làm tròn hai chữ số. Trả 0 khi kỳ đó chưa có đề xuất.
- `pendingItems` và `openReports` đếm theo hiện trạng. `reportedItems` đếm các bài khác nhau còn báo cáo `OPEN` hoặc `IN_REVIEW`. `topSubjects` xếp theo số bài có gắn môn học, đã được duyệt và thuộc kỳ thống kê. Có thể lấy danh sách bài chờ duyệt từ `GET /admin/items` và bài bị báo cáo từ `GET /admin/reports?targetType=ITEM`.

## Kiểm thử

`.\mvnw.cmd -o -B -ntp package` chạy 42 kiểm thử Maven. Bộ `scripts/integration_test.py` chạy thêm 32 nhóm kiểm tra trên MySQL cục bộ riêng, trong đó có 6 nhóm cho Sprint 7. Các ca mới kiểm tra xác nhận cùng lúc, đánh giá trùng, cập nhật điểm đồng thời, phân quyền báo cáo và công thức thống kê. Cách chuẩn bị database test và chạy script nằm trong [hướng dẫn Sprint 6](SPRINT6.md#6-kiểm-chứng).
