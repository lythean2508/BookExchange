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

- Backend đã có API quản lý tài khoản/danh mục, audit logs và thông báo hàng loạt từ bản 1.7.0. Các màn hình Admin prototype tương ứng cần nối vào API mới; Google OAuth chưa được tích hợp.
- Backend 1.7.0 có upload ảnh chat qua multipart; chỉ hai bên hội thoại được đọc ảnh. API gửi IMAGE bằng URL HTTPS cũ vẫn được giữ; không gửi base64 vào API tin nhắn.
- Trang đề xuất/hộp thư lấy tối đa 50 bản ghi cho một lần tải; hồ sơ công khai đã dùng authorId và phân trang phía server từ bản sửa 01/12/2026.
- Ô tìm kiếm/danh mục trong quản lý bài cá nhân lọc trong trang hiện tại; số lượng tab lấy từ totalElements phía backend.
- Thông báo không có dữ liệu thật không được thay bằng thông báo mẫu. Không có tính năng xác thực giấy tờ/MSSV chỉ nhờ đăng nhập email.
- Ảnh bài đăng mới và ảnh chat lưu trong database từ bản 1.7.0. Ảnh cũ còn file được sao lưu khi khởi động, giữ URL API; file đã mất trước nâng cấp không thể phục hồi từ metadata. Cần sao lưu cả payload ảnh trong database.
- Kiểm thử local và build JAR không thay thế kiểm thử Docker trên Render; trạng thái deploy thực tế phải được xác nhận riêng.


## Sửa lỗi frontend sau rà soát — 01/12/2026

Đã sửa 10 vấn đề được ghi nhận tại commit nền `b17c2b9`:

1. Popup login giữ nguyên uy tín 0/5, không thay bằng 5/5 hoặc tự gán trường học.
2. Giao dịch trả `senderReviewScore`/`receiverReviewScore`; UI lấy trạng thái đánh giá của đúng người đang xem, kể cả sau tải lại.
3. Chấp nhận/hủy/xác nhận/đánh giá làm mới toàn bộ cache bài đăng, đề xuất, hồ sơ, đánh giá và Admin.
4. Bản nháp lưu theo userId trong IndexedDB, gồm File ảnh thực tế; mở lại form khôi phục dữ liệu và tạo URL xem trước mới. Xóa nháp sau đăng thành công, thu hồi Blob URL khi bỏ ảnh/rời trang.
5. Tìm mã môn dùng `subjectCode` phía server, so sánh chính xác không phân biệt hoa thường trên các trường; mã không tồn tại trả 0 bài.
6. Chat đợi gửi thành công mới xóa nội dung, giữ nội dung khi thất bại, chặn gửi trùng khi đang gửi và giới hạn 5.000 ký tự.
7. Hồ sơ công khai lọc `authorId` tại server và phân trang 12 bài/trang; giữ điều kiện công khai AVAILABLE, không dùng nhánh truy vấn bài riêng tư.
8. Nút đăng tin trang chủ đưa khách đến đăng nhập với redirect về form; Navbar theo dõi thay đổi query mở popup.
9. Bỏ chọn ghi nhớ đăng nhập dùng sessionStorage; chọn ghi nhớ dùng localStorage. Chuyển chế độ/đăng xuất xóa dữ liệu cũ ở cả hai kho; không gửi rememberMe lên API login.
10. Hộp thư dùng nội dung/loại tin nhắn cuối thật, hiển thị nhãn ảnh và trạng thái chưa có tin; không dùng tiêu đề sản phẩm làm preview.

OpenAPI được cập nhật lên 1.6.1. Không cần thay đổi schema PostgreSQL/Supabase.

Kết quả kiểm chứng của bản sửa:

- Node frontend: 17/17 kiểm thử đạt, gồm 6 kiểm thử hồi quy mới.
- Java: 54/54 kiểm thử đạt; ngân sách truy vấn danh sách vẫn được kiểm tra.
- PostgreSQL local: 52 nhóm kiểm tra tích hợp đạt, gồm 4 nhóm hồi quy mới kiểm tra lọc tác giả/phân trang/quyền riêng tư, mã môn, trạng thái đánh giá hai phía và nội dung tin cuối.
- TypeScript/Vite production build và đóng gói Spring Boot JAR: đạt.
- oxlint: không có lỗi; còn 10 cảnh báo đã có trước lượt sửa.
- Kiểm tra UI trực tiếp sau sửa chưa hoàn tất: phiên này không có truy cập browser DOM; công cụ Windows dừng vì không xác định chắc URL của trình duyệt. Không xem kết quả kiểm thử tự động là bằng chứng đã nghiệm thu toàn bộ thao tác UI.

Chỉ sử dụng database local tách biệt và SMTP sink trong kiểm thử. Không thay đổi Supabase/Render; chưa commit/push/deploy bản sửa này.

## Đồng bộ giao diện UniPass — 01/12/2026

Nguồn tham khảo bố cục và thẻ nội dung:

- Vinted: https://www.vinted.com/
- USWDS Card: https://designsystem.digital.gov/components/card/
- Singapore Government Design System Card: https://designsystem.tech.gov.sg/components/card

Áp dụng vào giao diện hiện có, không nhập template hay thư viện UI mới:

- Khung nội dung chung tối đa 1.240px, lề 24px desktop / 16px mobile; thống nhất khoảng cách, panel, tiêu đề trang, nút và ô nhập.
- Dùng chung BrandMark, PageHeader, Panel và AuthShell; năm trang xác thực cùng một bố cục, các khung tài khoản và Admin dùng chung quy chuẩn.
- Thiết kế lại trang chủ, header/footer, thẻ bài đăng, sidebar tài khoản và dashboard Admin theo tông kem, cam đất, xanh lá.
- Trạng thái tải/rỗng/lỗi trên trang chủ; thông tin bài đăng lấy từ API, không tạo bài đăng hay số liệu minh họa thay thế dữ liệu thật.
- Minh họa campus-books.svg là tài nguyên SVG tự tạo; cho phép GET công khai đúng đường dẫn trong Spring Security.
- Giữ nguyên các sửa lỗi nghiệp vụ trong mục trước và các hợp đồng API hiện có.

Kiểm chứng:

- TypeScript/Vite production build: đạt; frontend 17/17 kiểm thử đạt.
- Maven `-Pweb test package`: 54/54 kiểm thử Java đạt, BUILD SUCCESS.
- Smoke test JAR với PostgreSQL local riêng: deep links, JS/CSS, SVG công khai, Swagger, API 401 và asset không tồn tại 404 đều đạt.
- oxlint: không có lỗi; còn 9 cảnh báo trong các khu vực đã tồn tại.
- Đã xem trực tiếp trang chủ/thẻ bài đăng và đăng nhập trên desktop; trang chủ và đăng nhập trên khung iPhone 393px. Chưa nghiệm thu toàn bộ màn hình và thao tác tài khoản/Admin; người dùng dừng Computer Use bằng Escape ở lần kiểm tra tiếp theo.

Bản sửa nằm ở local. Không commit, push hoặc deploy trong lượt chỉnh giao diện này. Database production và dịch vụ gửi email không bị thay đổi.

## Hoàn thiện backend và bản đồ — 01/12/2026

Đối chiếu phạm vi backend trong đề cương đã trích ở `work/report_s1_s6/proposal.txt`, các endpoint và hợp đồng frontend. Các khoảng trống về quản lý tài khoản/danh mục, audit, thông báo, ảnh chat và bản đồ được triển khai tại [BACKEND-COMPLETION.md](BACKEND-COMPLETION.md).

Kết quả kiểm chứng bản OpenAPI 1.7.0:

- Maven `-Pweb test package`: **65/65**, BUILD SUCCESS.
- PostgreSQL 17 local: **63 nhóm kiểm tra tích hợp đạt**; dữ liệu thử `bookexchange_test_3f7a50614d36`.
- MySQL 8.0.46 local: **63 nhóm kiểm tra tích hợp đạt**; dữ liệu thử `bookexchange_test_d15258b06398`.
- Frontend: **17/17** đạt, TypeScript/Vite production build thành công; oxlint không có lỗi, còn 9 cảnh báo ở các khu vực đã tồn tại.
- Bộ tích hợp kiểm tra thực tế quyền Admin, giữ kín password hash, chặn tự loại bỏ quyền, CRUD/chu trình danh mục, idempotency thông báo/ghi chú, thu hồi JWT sau khóa/mở khóa/đổi vai trò, ảnh DB không phụ thuộc file, quyền ảnh chat, rollback duyệt hàng loạt, tranh chấp phiên bản điểm hẹn và dữ liệu Dashboard.
- Migration đã chạy lặp an toàn trên hai DB; các bảng cơ sở và dữ liệu nghiệp vụ được giữ lại.
- Local `student_exchange`: migration cộng thêm đã áp dụng. Khởi động bản JAR mới ở cổng riêng 18084, health UP, Swagger **1.7.0**, sao lưu **2 ảnh cũ** vào DB. Số tài khoản/bài đăng/tin nhắn không đổi; `lythean250608@gmail.com` vẫn ADMIN. Tiến trình kiểm chứng đã dừng, không đụng backend người dùng ở cổng 8080.
- Geoapify kiểm thử các nhánh lỗi bằng HTTP server giả lập local; kiểm thử key thật được bổ sung ở mục bên dưới. Không gửi email ngoài SMTP sink khi kiểm tra.

Lưu ý môi trường kiểm chứng: Node child-process bị Windows sandbox từ chối. Bộ frontend chạy với `--test-isolation=none`; Vite dùng preload tạm trong `target/` để bỏ qua probe `net use` không cần thiết cho build local. Không sửa dependency, lockfile hoặc cấu hình build chính của project để thực hiện workaround.

Hợp đồng Swagger/JSON và hướng dẫn đã cập nhật. Chưa kiểm tra UI thao tác map/Admin mới; các màn hình đó cần gọi API mới. Chưa commit/push/deploy các thay đổi trong lượt backend này.

## Xác minh Geoapify thật — 01/12/2026

- `.env` có key hợp lệ về định dạng; không ghi key hoặc JWT vào kết quả kiểm chứng.
- Backend đang chạy ở cổng 8080 trả `geocodingEnabled=true`.
- Dùng cùng key với backend kiểm thử độc lập cổng 18084 và database fixture trên MySQL cổng 13317; đăng nhập MEMBER qua API bình thường.
- Tìm `Thành phố Hồ Chí Minh`: HTTP 200, có 1 kết quả, tọa độ 10.7737261 / 106.7166008.
- Reverse geocoding tọa độ trên: HTTP 200, có địa chỉ thực tế do Geoapify trả về.
- Tính khoảng cách hai điểm kiểm thử: HTTP 200, 1559 mét, loại STRAIGHT_LINE.
- Tra cứu lặp trả cùng kết quả; không đăng nhập khi gọi search nhận 401 đúng thiết kế.
- Không thay đổi dữ liệu/tài khoản thật. Tiến trình và database server kiểm thử đã dừng sau xác minh.

Kết quả chi tiết được lưu local tại `target/geoapify-live-results.json` (Git bỏ qua). Không sửa code, commit, push hoặc deploy trong lượt kiểm tra key này.

## Tích hợp map vào frontend — 01/12/2026

- Thêm feature `frontend/src/features/maps`: API service, DTO, query keys/hooks, bản đồ Leaflet tải theo nhu cầu, form điểm hẹn và panel trong chi tiết yêu cầu trao đổi. Dùng axiosClient/JWT hiện tại; không đưa key Geoapify vào frontend.
- Tìm địa chỉ tại Việt Nam bằng nút tìm/Enter; chọn kết quả, bấm bản đồ/kéo ghim/chọn tâm bản đồ, tra ngược địa chỉ bằng nút riêng, nhập tọa độ và chọn cơ sở có tọa độ thật. GPS chỉ yêu cầu khi người dùng bấm nút.
- Lưu địa chỉ, tọa độ và giờ tương lai qua PUT meeting với phiên bản tại lúc mở form. Link chỉ đường dùng tọa độ đã lưu và host Google Maps cố định. Nhận MEETING_UPDATED/EXCHANGE_UPDATED để tải lại điểm hẹn và các danh sách liên quan.
- Xung đột: giữ bản nháp, chặn lưu và có nút tải bản mới rõ ràng; không tự ghi đè bằng phiên bản mới. Chặn sửa ngay khi một bên xác nhận bàn giao; backend vẫn kiểm tra quyền/trạng thái/phiên bản.
- Qua trình duyệt phát hiện MySQL DATETIME trả LocalDateTime không có múi giờ, làm 15:00 thành 08:00. Đã chuẩn hóa thời gian JDBC thành UTC trong SqlSupport và MapService; thêm kiểm thử hồi quy Java và xác nhận HTTP cùng UI giữ đúng 15:00 khi lưu/tải lại/mở sửa.

**Kết quả kiểm chứng:**

- `npm run build`: đạt, bản đồ nằm trong chunk riêng. `npm run lint`: 0 lỗi, 9 cảnh báo có sẵn ngoài feature map.
- 22 kiểm thử frontend đạt, gồm 5 nhóm mới về tọa độ, quyền sửa/trạng thái, thời gian, payload có version và URL chỉ đường.
- `mvnw.cmd -Pweb package`: đạt, 67 kiểm thử Java đạt.
- 63 nhóm HTTP tích hợp MySQL đạt sau thay đổi, trên database tách biệt `bookexchange_test_d301769983ca`; gồm kiểm tra UTC giờ hẹn, quyền riêng tư, cập nhật đồng thời và khóa sửa sau xác nhận bàn giao. Thêm kiểm tra cổng trước khi chạy suite để tránh kiểm tra nhầm một server QA đang chạy. Kết quả local: `target/integration-results.json`. PostgreSQL chưa chạy lại trong lượt frontend này.
- Trình duyệt ở cổng QA 18083, fixture MEMBER riêng: tìm địa chỉ thật qua Geoapify, chọn tâm bản đồ, tra ngược địa chỉ, chặn lưu thiếu ghim, lưu, tải lại và mở sửa giữ đúng vị trí/giờ hẹn. Đã kiểm tra link chỉ đường trỏ đúng tọa độ đã lưu.
- Đối tác cập nhật bằng phiên đăng nhập khác: WebSocket cập nhật địa chỉ/giờ/link đã lưu, giữ nguyên bản nháp đang nhập và hiện cảnh báo xung đột. Tải bản mới cập nhật form đúng phiên bản; sau SENDER_CONFIRMED, nút lưu bị khóa.
- Giao diện 390×844: bản đồ, ghim, attribution và các trường/nút hiển thị được; không tràn ngang, tile OSM tải thành công. Console không có lỗi. Đã khôi phục viewport mặc định.
- Không yêu cầu/lấy vị trí GPS thật khi kiểm thử; không gửi email thử, không tạo dữ liệu trên database thật/Render/Supabase. Server QA và MySQL kiểm thử đã dừng. Backend local cổng 8080 đang hoạt động; chưa commit/push/deploy lượt tích hợp map này.

## Tích hợp toàn bộ API bổ sung vào frontend — 01/12/2026

Đối chiếu 85 thao tác REST trong OpenAPI 1.7.0 với các luồng đang được router production sử dụng; bảng chi tiết tại `FRONTEND-API-COVERAGE.md`. Không thêm API không có trong backend để khớp prototype.

- Thay các route placeholder bằng `LiveAdminUsers`, `LiveAdminCatalog`, `LiveAdminLogs`. Có tìm/lọc/phân trang, chi tiết, ghi chú nội bộ, LOCK/UNLOCK/WARN, vai trò và các bước xác nhận trước thao tác. Không tự thay đổi quyền hoặc khóa chính mình; backend tiếp tục bảo vệ Admin cuối cùng và phiên đăng nhập.
- CRUD đủ bốn resource universities/campuses/subjects/categories; body theo danh sách trường backend. Lấy toàn bộ trang của dữ liệu lựa chọn để không mất trường/danh mục sau trang đầu. Đặt tọa độ cơ sở bằng bản đồ, tìm địa chỉ hoặc tọa độ nhập tay; không dựng tọa độ giả cho cơ sở chưa có vị trí.
- Thông báo thật qua API, giữ `unreadCount` của toàn bộ hộp thư khi chuẩn hóa phân trang; đọc từng/toàn bộ, lọc chưa đọc và phân trang. Nhận các sự kiện WebSocket thông báo, tải lại khi kết nối xác thực lại; link EXCHANGE mở đúng requestId trong modal chi tiết giao dịch.
- Gửi thông báo trong ứng dụng đến tài khoản ACTIVE, có danh sách ID hoặc toàn hệ thống trong hạn mức. Request UUID giữ nguyên khi thử lại cùng nội dung để chống gửi trùng; không dùng lựa chọn KTX giả không có trong hợp đồng API.
- Duyệt/từ chối nhóm tối đa 20 bài với danh sách ID và lý do chung đúng contract `reasons: string[]`; lỗi giữ nguyên lựa chọn để sửa/thử lại.
- Chat tải chi tiết hội thoại, chọn JPEG/PNG tối đa 5MB, upload bằng multipart field `file`, hiển thị ảnh qua Blob với JWT. Không hiển thị URL API nội bộ như một tin nhắn văn bản; không gắn JWT vào URL.
- Dashboard dùng thành viên mới, số/tỷ lệ bài tặng và `dailyItems` thật; có kiểm tra health. Điểm hẹn bổ sung tính khoảng cách chim bay từ tọa độ nhập tay hoặc GPS khi người dùng chủ động cấp quyền; thay đổi điểm xuất phát không hiển thị kết quả cũ.

Kiểm chứng: build TypeScript/Vite production đạt; lint không có lỗi và không có cảnh báo mới trong các module tích hợp; 27 kiểm thử frontend đạt. Trình duyệt + đối chiếu persistence: 14 nhóm đạt, gồm tạo cả bốn nhóm danh mục, sửa trường, tọa độ lưu/tải lại, ghi chú, nhắc nhở và nhật ký; duyệt nhóm 2 bài; gửi thông báo một fixture, đọc/lọc và deep link; ảnh chat upload/tải lại bằng API riêng tư; tính khoảng cách 1,56km; chặn MEMBER vào Admin và form 390×844 không tràn ngang. Console không có lỗi.

Không kiểm thử bằng cách xóa/cấp quyền tài khoản hoặc gửi thông báo trên dữ liệu thật. Các API thay đổi quyền/xóa vẫn có kiểm tra hợp đồng trong code và kiểm thử HTTP backend. Không lấy GPS thật hoặc gửi email/ghi production khi nghiệm thu. Kết quả local: `target/frontend-all-api-ui-results.json`, `target/all-api-frontend-tests.log`, `target/all-api-frontend-build.log`. Chưa commit/push/deploy lượt này.

Hồi quy cuối lượt: 63 nhóm HTTP MySQL đạt trên database `bookexchange_test_98ca8344d0e5` với bản đóng gói frontend mới; `target/integration-results.json` hoàn tất 20:40 ngày 01/12/2026. Không chạy lại PostgreSQL hoặc Java unit trong lượt chỉ thay frontend. Backend chính được khởi động bằng `run.ps1 -SkipFrontend` sau khi frontend đã build; health UP tại cổng 8080. Các cổng QA 18083/13317 đã dừng.
