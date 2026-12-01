# Kiểm tra và tích hợp UniPass vào BookExchange

Ngày kiểm tra: 30/11/2026. Backend: Lý Thế An — 24520001. Frontend gốc: Nguyễn Huy Bình — 24520197.

## Phạm vi và nguồn mã

- Frontend: https://github.com/nguyenhuybinh370/UniPass, commit `be4f3dd5df2cb906f25551f57a27a9f79b49b0b1`.
- Backend trước tích hợp: https://github.com/lythean2508/BookExchange, commit `0fe07481da5dc8c9cfd1fa40b562198e615dbc56`.
- Mã frontend được đưa vào `frontend/` trong BookExchange. Không ghi đè repository UniPass gốc, không sao chép Git credentials hoặc file `.env` riêng.
- Giữ React/Vite của Bình và API Spring Boot của An; Supabase tiếp tục là PostgreSQL cho backend. Trình duyệt không kết nối trực tiếp database và không cần Firebase.

## Các lỗi tìm thấy và cách xử lý

| Khu vực | Kết quả kiểm tra bản gốc | Xử lý trong bản tích hợp |
| --- | --- | --- |
| Build | TypeScript lỗi vì thiếu module Admin logs và một số kiểu dữ liệu không khớp | Sửa import, kiểu dữ liệu và route; build production thành công |
| Dependency | Audit phát hiện `follow-redirects` và `postcss-selector-parser` cần vá | Cập nhật lockfile theo bản vá tương thích; không nâng major tùy tiện |
| API URL | Không thống nhất host hay URL có `/api/v1`; ảnh tương đối chạy sai khi FE khác origin | Chuẩn hóa prefix một lần; mặc định cùng origin; chuẩn hóa URL ảnh |
| Đăng nhập | Có nhánh tạo danh tính giả, refresh token gọi endpoint chưa tồn tại, dùng role từ cache | Đăng nhập lấy JWT rồi đọc `/me`; khi khởi động đọc lại hồ sơ thật; 401 hết phiên yêu cầu đăng nhập lại |
| Google | Nút OAuth chỉ giả lập thành công | Không tạo phiên Google giả trong production; thông báo chưa tích hợp |
| Đăng ký/OTP | Cố định trường/cơ sở ID 1; xác minh xong tạo user giả thay vì đăng nhập thật | Chọn trường/cơ sở từ catalog; OTP thành công chuyển tới đăng nhập; không tự cấp JWT |
| Quên mật khẩu | Giao diện nhận số điện thoại dù API chỉ nhận email | Giới hạn khôi phục bằng email |
| Bài đăng | Payload `type`, thiếu category ID; giá EXCHANGE gửi 0; dữ liệu form có sẵn từ prototype | Gửi đúng `tradeType`, category/campus/subject ID thật; SALE > 0, GIVEAWAY = 0, EXCHANGE = null; form trống |
| Ảnh bài đăng | Giới hạn phía UI chưa đúng 6; ảnh pending không có Authorization | Tối đa 6 ảnh tổng cộng kể cả ảnh cũ; JPEG/PNG <= 5 MB; component ảnh lấy blob với Bearer cho endpoint riêng |
| Tìm kiếm | Nhiều tham số prototype không được backend nhận; autocomplete dùng bài mẫu | Gửi q/tradeType/categoryId/subjectId/campusId và sort được hỗ trợ; gợi ý lấy bài thật; bỏ lựa chọn chưa có dữ liệu |
| Hiển thị | Có bài mẫu khi API rỗng/lỗi, rating và thông tin trường/địa điểm được điền giả | Danh sách rỗng giữ rỗng; chi tiết 404 có thông báo; metadata người đăng/danh mục/trường/cơ sở lấy từ backend |
| Đề xuất | Nút gửi đề xuất bị vô hiệu với bài bán/tặng; thiếu metadata đối tác | Cho gửi đúng cả ba hình thức; bổ sung tên/ID/trường/uy tín đối tác và ảnh bìa qua truy vấn có JOIN |
| Hoàn tất | Một số nút PATCH trạng thái bài không có API tương ứng | Hoàn tất thông qua hai bên xác nhận giao dịch; ẩn dùng DELETE; đăng lại qua sửa bài và chờ duyệt |
| Chat | AUTH gửi `token` thay vì `accessToken`; đọc sai cấu trúc sự kiện; sender ID cố định; có hội thoại mẫu | Đúng AUTH frame và `{type,data}`; danh tính từ JWT/hồ sơ; không tự tạo hội thoại mẫu khi API rỗng |
| Báo cáo | Chọn ảnh trong UI nhưng chỉ gửi JSON, ảnh không tới server; phân trang bắt đầu sai | Có ảnh gửi multipart với `files`, không ảnh giữ JSON; tối đa 6 ảnh; lấy ảnh bằng JWT; chuyển UI page 1 thành API page 0 |
| Hồ sơ | Lưu form chưa gọi API; đổi mật khẩu sai tên trường | PUT `/me`; gửi `currentPassword`; thay mật khẩu xong kết thúc phiên cũ |
| Admin | Trang kỳ vọng dữ liệu prototype khác response API; một số thao tác không có endpoint | Nối thật duyệt bài, báo cáo có ảnh và dashboard; chức năng chưa có API hiện thông báo chưa hỗ trợ |
| Đóng gói | Repository backend chưa phục vụ giao diện React | Docker build Node rồi Maven, đưa dist vào Spring Boot; fallback chỉ các route UI; Swagger/API giữ route và phân quyền riêng |

Các trường hiển thị mới của Item và ExchangeRequest không gồm email, MSSV, mật khẩu hoặc ghi chú nội bộ. Số lượt JDBC khi lấy 50 bài vẫn là 3, danh sách đề xuất vẫn là 2. OpenAPI được cập nhật phiên bản 1.6.0.

## Cách sử dụng sau tích hợp

Từ thư mục gốc BookExchange:

```powershell
.\run.ps1
```

Script đọc `.env` riêng, build frontend rồi chạy Spring Boot. Yêu cầu Java 21 và Node 24 (hoặc Node đáp ứng yêu cầu Vite). Không cần cài Docker để chạy local.

- Giao diện: http://localhost:8080/
- Swagger: http://localhost:8080/docs/index.html
- Chỉ chạy API khi cần: `.\run.ps1 -SkipFrontend` (nếu dist cũ còn tồn tại thì Maven vẫn có thể đóng gói dist đó).
- Frontend hot reload: chạy backend rồi `npm --prefix frontend run dev`; Vite proxy `/api` và `/ws` tới cổng 8080.
- Hai máy dùng chung dữ liệu: Bình mở giao diện online hoặc đặt `VITE_API_BASE_URL=https://bookexchange-api.onrender.com` trong frontend chạy riêng. Backend cấp CORS cho đúng origin của Bình. Không gửi DB_PASSWORD, JWT_SECRET hoặc Brevo key cho frontend.

## Kiểm chứng

Kết quả kiểm tra local ngày 30/11/2026; hoàn tất bàn giao ngày 01/12/2026. Database kiểm thử là database local tách biệt; SMTP sink giữ thư trong tiến trình kiểm thử, không gửi OTP ra Internet.

| Kiểm tra | Kết quả |
| --- | --- |
| TypeScript + Vite production build | Đạt |
| Contract frontend bằng Node test runner | 11/11 đạt |
| Java unit/security/query budget tests | 54/54 đạt |
| PostgreSQL local, gồm schema/REST/WebSocket/ảnh/phân quyền/giao dịch đồng thời | 48 nhóm kiểm tra đạt |
| MySQL local với cùng bộ kiểm tra | 48 nhóm kiểm tra đạt |
| Đóng gói React vào Spring Boot JAR | Đạt; chạy lại smoke check route UI, JS/CSS, Swagger và API authorization |
| npm audit toàn bộ dependency và production dependency | 0 lỗ hổng được công cụ báo tại thời điểm kiểm tra |
| oxlint | Không có lỗi; còn 10 cảnh báo về React effects/Fast Refresh/refs, cần tiếp tục cải thiện |
| PowerShell `run.ps1` | Parser kiểm tra thành công |

Đã thao tác trên trình duyệt với tài khoản chỉ có trong database thử nghiệm:

- Đăng nhập MEMBER và ADMIN; MEMBER mở đường dẫn Admin được chuyển khỏi khu vực quản trị.
- Tạo bài SALE với trường/cơ sở/danh mục thật và ảnh; bài lưu PENDING, ảnh riêng tư đọc qua Bearer/Blob đúng kích thước ảnh gốc.
- Duyệt bài bằng Admin; bài xuất hiện công khai sau duyệt.
- Gửi báo cáo có ảnh từ UI; xem lại ảnh trong lịch sử của người gửi và hàng đợi Admin; kiểm tra lại sau khi tách custom hook ảnh.
- Gửi tin nhắn và nhận ngay ở tài khoản bên kia qua WebSocket, không reload.
- Tạo đề xuất SALE, hiển thị đúng đối tác, chấp nhận ở phía chủ bài và gửi xác nhận bàn giao đầu tiên. Quy tắc xác nhận hai phía/đánh giá đã được kiểm tra đầy đủ ở bộ API integration.
- Frontend riêng cổng 5173 gọi backend qua CORS; trang chi tiết ở viewport 390 px không còn tràn ngang.

Không dùng tài khoản thử nghiệm hoặc gửi email thử nghiệm lên database/dịch vụ production. Docker image chưa build bằng daemon trên máy local; quá trình build/deploy trên Render được kiểm tra riêng sau push.

Các lệnh kiểm tra có thể chạy lại:

```powershell
npm --prefix frontend ci --ignore-scripts
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
.\mvnw.cmd -Pweb test package
```

`scripts/integration_test.py` chạy với một PostgreSQL/MySQL local riêng theo tham số `--psql` hoặc `--mysql`; không trỏ script vào Supabase production. `--ui-hold` khởi động lại server thử nghiệm sau kiểm tra rate limit và giữ tối đa 30 phút để thử giao diện. Tạo `target/ui-qa.stop` để kết thúc.

## Giới hạn còn lại

- CRUD người dùng/danh mục của Admin, audit logs, thông báo hệ thống hàng loạt và Google OAuth chưa có API hoàn chỉnh; các màn hình tương ứng không được trình bày như đã vận hành.
- API hiện không cung cấp dịch vụ upload ảnh chat; trường IMAGE dùng URL ảnh HTTPS theo kiểm tra của backend. Không gửi base64 vào API tin nhắn.
- Trang đề xuất/hộp thư lấy tối đa 50 bản ghi cho một lần tải; trang hồ sơ công khai suy ra bài của tác giả từ 50 bài công khai gần nhất. Cần thêm phân trang/endpoint theo tác giả nếu mở rộng quy mô.
- Ô tìm kiếm/danh mục trong quản lý bài cá nhân lọc trong trang hiện tại; số lượng tab lấy từ totalElements phía backend.
- Thông báo không có dữ liệu thật không được thay bằng thông báo mẫu. Không có tính năng xác thực giấy tờ/MSSV chỉ nhờ đăng nhập email.
- File ảnh vẫn lưu trên filesystem của backend. Render không có ổ đĩa bền vững có thể mất file qua lần deploy/restart; cần chuyển storage sang dịch vụ bền vững trước vận hành dài hạn.
- Kiểm thử local và build JAR không thay thế kiểm thử Docker trên Render; trạng thái deploy thực tế phải được xác nhận riêng.
