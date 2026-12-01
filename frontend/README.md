# UniPass frontend trong BookExchange

Giao diện React 19, TypeScript và Vite của Nguyễn Huy Bình, tích hợp với backend Spring Boot của Lý Thế An. Nguồn: [nguyenhuybinh370/UniPass](https://github.com/nguyenhuybinh370/UniPass), commit `be4f3dd5df2cb906f25551f57a27a9f79b49b0b1`. Thay đổi tích hợp chỉ được ghi vào repository BookExchange.

## Chạy cùng backend

Tại thư mục cha `bookexchange`, chạy ` .\run.ps1 ` rồi mở http://localhost:8080/. Script build frontend và Spring Boot phục vụ chung origin. Cần Java 21, Node 24 và `.env` backend hợp lệ; không cần cài Docker local.

## Phát triển giao diện với hot reload

Chạy backend ở cổng 8080, sau đó trong thư mục `frontend`:

```powershell
npm ci --ignore-scripts
npm run dev
```

Mở http://localhost:5173/. Vite proxy `/api` và `/ws` đến backend; có thể chỉnh proxy trong `vite.config.ts` nếu đổi cổng backend.

Mặc định `VITE_API_BASE_URL=/api/v1`. Để frontend local gọi API online, tạo `.env.local`:

```dotenv
VITE_API_BASE_URL=https://bookexchange-api.onrender.com
VITE_USE_MOCK=false
```

Backend phải cấu hình đúng `CORS_ORIGINS` cho origin frontend. WebSocket tự suy ra `/ws/chat` từ origin API. Thay biến Vite cần khởi động lại dev server hoặc build lại.

Không đặt mật khẩu database, JWT signing secret hoặc khóa Brevo vào bất kỳ biến `VITE_*` nào: các biến này đi vào mã gửi cho trình duyệt. Production luôn tắt mock, kể cả đặt `VITE_USE_MOCK=true` khi build.

## Kiểm tra

```powershell
npm test
npm run lint
npm run build
```

Các kiểm thử contract dùng Node test runner, kiểm tra prefix API, tìm kiếm, giá theo hình thức, ảnh và phạm vi gửi Bearer token. Node 24 hỗ trợ chạy trực tiếp những file TypeScript kiểm thử này.

## Luồng đã nối API

Đăng ký/OTP, đăng nhập JWT, quên/đổi mật khẩu, hồ sơ, catalog, đăng/sửa/ẩn bài, tối đa 6 ảnh và ảnh bìa, tìm kiếm, đề xuất/giao nhận/đánh giá, hội thoại riêng qua REST + WebSocket, báo cáo kèm tối đa 6 ảnh, duyệt bài/xử lý báo cáo/thống kê Admin.

Google OAuth, quản lý người dùng/danh mục Admin, audit logs và thông báo hàng loạt chưa có API hoàn chỉnh; giao diện hiển thị trạng thái chưa khả dụng. Xem [báo cáo kiểm tra tích hợp](../INTEGRATION-REVIEW.md) để biết lỗi đã sửa, bằng chứng kiểm thử và các giới hạn còn lại.
