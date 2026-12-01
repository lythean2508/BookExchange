# Tài Liệu Thiết Kế Kỹ Thuật (Design Document)
## Tích hợp & Cấu hình Backend API vào Frontend UniPass (Phase 1)

> **Dự án:** UniPass — Nền tảng Trao đổi, Sang nhượng & Tặng đồ dùng Sinh viên\
> **Tài liệu nguồn:** `D:\Đồ Án 1\bookexchange-openapi.json` (OpenAPI 3.0.3)\
> **Ngày lập:** 2026-11-14\
> **Trạng thái:** Chờ phê duyệt (Pending Approval)

---

### 1. Mục Đích & Bối Cảnh (Intent & The Why)
Frontend UniPass đã có sẵn các màn hình giao diện cốt lõi (Auth, Trang chủ, Đăng tin, Chi tiết bài, Hồ sơ cá nhân và Quản lý bài đăng của tôi). Hiện tại các trang này đang sử dụng dữ liệu tĩnh hoặc mock sơ khai. Backend đã cung cấp tài liệu API chuẩn qua OpenAPI spec `bookexchange-openapi.json`.

Mục tiêu của giai đoạn này là cấu hình và kết nối toàn bộ các API đã có màn hình tương ứng trên Frontend, bổ sung các thiếu sót nhỏ của FE mà không tự động phát sinh các màn hình lớn chưa có (như Admin hay Chat), đồng thời đồng bộ hóa hoàn toàn Mock Adapter để đảm bảo dự án có thể chạy mượt mà cả khi bật mock lẫn khi kết nối server backend thật.

---

### 2. Mục Tiêu, Phi Mục Tiêu & Chống Mục Tiêu (Goals, Non-goals, Anti-goals)

#### 2.1. Mục Tiêu (Goals)
1. **Chuẩn hóa tầng HTTP Client**: Cập nhật interceptor trong `responseNormalize.ts` và `axiosClient.ts` để tự động chuyển đổi DTO của Spring Boot sang chuẩn `ApiResponse<T>` và `PaginatedResponse<T>` theo đúng quy chuẩn dự án [.agent/rules/API_CONVENTIONS.md](file:///D:/Đồ%20Án%201/UniPass/.agent/rules/API_CONVENTIONS.md).
2. **Khớp 100% đường dẫn trong `src/api/endpoints.ts`**: Chuyển từ các endpoint tạm (`/posts`) sang chuẩn OpenAPI (`/items`, `/item-catalog`, `/me`, `/auth`, v.v.).
3. **Hoàn thiện luồng Auth & Hydrate thông tin người dùng**:
   - Bổ sung trường bắt buộc `studentCode` và `universityId` vào form đăng ký (`RegisterPage.tsx`).
   - Sau khi `login` lấy JWT thành công, tự động lấy `Profile` từ `GET /api/v1/me` để nạp vào `AuthContext`.
4. **Kết nối API cho 4 cụm màn hình đã có**:
   - **Trang chủ**: `GET /api/v1/item-catalog` (danh mục & trường/campus), `GET /api/v1/items` (lọc theo `type`: `EXCHANGE`, `SALE`, `GIVEAWAY`).
   - **Chi tiết bài đăng (`/posts/:id`)**: `GET /api/v1/items/{id}`, `POST /api/v1/items/{itemId}/exchange-requests`.
   - **Đăng tin mới (`/posts/create`)**: `POST /api/v1/items`, `POST /api/v1/items/{id}/images`.
   - **Hồ sơ & Quản lý bài (`/profile`, `/profile/my-posts/:id`)**: `GET/PUT /api/v1/me`, `POST /api/v1/me/change-password`, `GET /api/v1/me/reputation`, `GET /api/v1/me/items`, `DELETE /api/v1/items/{id}`, và `PUT /api/v1/exchange-requests/{requestId}/decision` (`{ accept: boolean }`).
5. **Đồng bộ Mock Adapter**: Cập nhật `mockService.ts` và `mockAdapter.ts` hỗ trợ toàn bộ các endpoint trên với cùng data contract của OpenAPI khi `VITE_USE_MOCK=true`.

#### 2.2. Phi Mục Tiêu (Non-goals - Để lại làm sau)
- Không dựng giao diện hoặc kết nối API Admin (`/api/v1/admin/*`) vì FE chưa có màn hình Admin Dashboard / Moderation.
- Không dựng giao diện hoặc kết nối API Chat/Hội thoại (`/api/v1/conversations/*`) vì FE chưa có trang Hộp thư / Chatroom.
- Không tạo trang lịch sử đề xuất riêng (`/api/v1/me/exchange-requests`) dạng toàn cục mà chỉ xử lý duyệt đề xuất ngay tại màn hình Quản lý bài đăng của tôi (`MyPostDetailPage`).

#### 2.3. Chống Mục Tiêu (Anti-goals)
- Không đập đi xây lại cấu trúc component UI đang hoạt động tốt.
- Tuyệt đối không dùng `any` trong TypeScript.
- Không hardcode endpoint URL trong component UI.
- Không gọi trực tiếp `axiosClient` từ UI Component (phải qua Custom Hooks / TanStack Query).

---

### 3. Ràng Buộc Kỹ Thuật (Constraints)
- **7 Strict Laws & Quy chuẩn UniPass**: Tuân thủ tuyệt đối [API_CONVENTIONS.md](file:///D:/Đồ%20Án%201/UniPass/.agent/rules/API_CONVENTIONS.md) và [CODE_CONVENTIONS.md](file:///D:/Đồ%20Án%201/UniPass/.agent/rules/CODE_CONVENTIONS.md).
- **Backend Response Structure**: Backend Spring Boot trả về direct object (DTO) thay vì bọc sẵn `{ success, data }`, và trả về `ItemPage` với các trường `{ content, page, size, totalElements, totalPages }`. Tầng Interceptor phải chịu trách nhiệm chuẩn hóa.
- **Bảo toàn Mock**: Chuyển đổi giữa `VITE_USE_MOCK=true` và `false` phải mượt mà, không yêu cầu thay đổi bất kỳ dòng code nghiệp vụ nào ở tầng features.

---

### 4. Các Phương Án Kiến Trúc Đã Cân Nhắc (Approaches)

#### Phương án 1: Chuẩn hóa dữ liệu qua Response Interceptor Adapter (ĐÃ CHỌN)
- **Cơ chế**: Tại `responseNormalize.ts` và interceptor của Axios, khi nhận phản hồi 2xx từ server:
  - Tự động wrap payload thô vào cấu trúc chuẩn `ApiResponse<T>`:
    ```typescript
    { success: true, message: 'Thành công', data: rawData, timestamp: ... }
    ```
  - Nếu payload là dạng phân trang Spring Page (chứa `content` và `totalElements`), tự động chuẩn hóa thành `PaginatedResponse<T>` với metadata:
    ```typescript
    meta: {
      page: rawData.page,
      limit: rawData.size,
      totalItems: rawData.totalElements,
      totalPages: rawData.totalPages,
      hasNextPage: rawData.page < rawData.totalPages - 1,
      hasPrevPage: rawData.page > 0
    }
    ```
- **Lý do chọn**: Đảm bảo Anti-Corruption Layer, cách ly hoàn toàn UI khỏi sự thay đổi của cấu trúc thô backend. Dễ bảo trì và mở rộng trong tương lai. Giữ nguyên 100% các component hiện có mà không sợ gãy giao diện.

#### Phương án 2: Bỏ vỏ bọc, đổi toàn bộ Frontend sang Direct DTO (ĐÃ LOẠI BỎ)
- **Đánh đổi**: Phải refactor lại hàng loạt các hook, types và các component đang truy cập vào `.data`. Nguy cơ cao gây lỗi giao diện và vi phạm quy ước đã đặt ra trong `.agent/rules/API_CONVENTIONS.md`.

---

### 5. Chi Tiết Hiện Thực Kỹ Thuật (How It Gets Made)

#### 5.1. Tầng Core API & Endpoints (`src/api/`)
- Cập nhật `src/api/endpoints.ts`:
  - `AUTH`: `LOGIN: '/auth/login'`, `REGISTER: '/auth/register'`, `VERIFY_EMAIL: '/auth/verify-email'`, `RESEND_VERIFICATION: '/auth/resend-verification'`, `FORGOT_PASSWORD: '/auth/forgot-password'`, `RESET_PASSWORD: '/auth/reset-password'`.
  - `ITEMS`: `CATALOG: '/item-catalog'`, `LIST: '/items'`, `DETAIL: (id) => `/items/${id}``, `CREATE: '/items'`, `UPDATE: (id) => `/items/${id}``, `DELETE: (id) => `/items/${id}``, `UPLOAD_IMAGES: (id) => `/items/${id}/images``, `THUMBNAIL: (id, imgId) => `/items/${id}/images/${imgId}/thumbnail``.
  - `EXCHANGE`: `CREATE: (itemId) => `/items/${itemId}/exchange-requests``, `DECISION: (requestId) => `/exchange-requests/${requestId}/decision``, `MY_EXCHANGES: '/me/exchange-requests'`.
  - `ME`: `PROFILE: '/me'`, `ITEMS: '/me/items'`, `CHANGE_PASSWORD: '/me/change-password'`, `REPUTATION: '/me/reputation'`.
- Nâng cấp `src/api/interceptors/responseNormalize.ts` để tự động bọc thành công và ánh xạ `ItemPage` thành `PaginatedResponse`.

#### 5.2. Cụm Auth & Profile Hydration (`src/features/auth/` & `src/context/AuthContext.tsx`)
- Cập nhật `RegisterRequest` trong `src/features/auth/types/index.ts`: thêm `studentCode: string; universityId: number;`.
- Cập nhật `RegisterPage.tsx`: Thêm input nhập Mã số sinh viên (MSSV) và chọn trường đại học (từ catalog hoặc mặc định ĐHQG-HCM, ID=1).
- Cập nhật `useLogin.ts`: Sau khi đăng nhập thành công và lưu access token, thực hiện gọi API `GET /api/v1/me` để lấy `Profile` (`userId`, `fullName`, `email`, `studentCode`, `trustScore`, `role`) và truyền vào `login(userData, token)` của `AuthContext`.

#### 5.3. Cụm Trang Chủ & Khám Phá (`src/features/posts/` & `src/pages/Home/`)
- Tạo `src/features/posts/api/catalogApi.ts` & hook `useItemCatalog`: gọi `GET /api/v1/item-catalog` để lấy danh mục môn học, danh sách trường.
- Tạo `useItemsQuery` trong `src/features/posts/hooks/useItemsQuery.ts`: gọi `GET /api/v1/items` với params `{ type, category, page, size }`.
- Gắn hook vào `BarterSection` (lọc `type=EXCHANGE`), `FreeCornerSection` (lọc `type=GIVEAWAY`), và `SubjectMarketSection` (lọc `type=SALE` hoặc môn học).

#### 5.4. Cụm Chi Tiết Bài Đăng & Gửi Đề Xuất (`src/features/posts/pages/ProductDetailPage.tsx`)
- Tạo hook `useItemDetail(id)`: gọi `GET /api/v1/items/{id}`.
- Tạo hook `useCreateExchangeRequest`: gọi `POST /api/v1/items/{itemId}/exchange-requests` với `{ offeredItemId, compensationAmount, meetingLocation, note }`.
- Nâng cấp modal Đề xuất trao đổi:
  - Nếu bài đăng là `EXCHANGE`: Hiển thị dropdown cho người dùng chọn món đồ khả dụng từ kho của họ (`useMyItems({ status: 'AVAILABLE' })`) để gán `offeredItemId`, kèm ô nhập ghi chú `note` và địa điểm hẹn gặp `meetingLocation`.
  - Nếu bài đăng là `GIVEAWAY` (xin nhận đồ) hoặc `SALE` (mua lại): Tự động đặt `offeredItemId = null` và chỉ hiển thị ô nhập ghi chú `note`.
- Thay thế mock tĩnh trong `ProductDetailPage.tsx` bằng dữ liệu từ hook thật.

#### 5.5. Cụm Đăng Tin & Tải Lên Ảnh (`src/features/posts/pages/CreatePostPage.tsx`)
- Chuẩn hóa DTO gửi đi theo `ItemRequest`: `{ title, description, category, type, price, desiredExchange, itemCondition, conditionNote, universityId, campusId }`.
- Tạo hook upload ảnh `useUploadItemImages`: gửi `FormData` chứa các file ảnh tới `POST /api/v1/items/{id}/images`.
- Kết nối `CreatePostPage.tsx` để thực hiện 2 bước tuần tự: Tạo item -> Tải ảnh lên cho item vừa tạo -> Điều hướng về chi tiết bài.

#### 5.6. Cụm Hồ Sơ & Quản Lý Bài Của Tôi (`src/features/profile/` & `src/pages/MyPostDetail/`)
- Tạo `profileApi.ts` và các hook: `useMyProfile`, `useUpdateProfile`, `useChangePassword`, `useMyReputation`, `useMyItems`.
- Gắn `useMyProfile` và `useChangePassword` vào `UserProfileOverviewPage.tsx` và `UserProfileSecurityPage.tsx`.
- Gắn `useMyItems` vào `UserProfilePostsPage.tsx` (hỗ trợ lọc status: `AVAILABLE`, `PENDING`, `COMPLETED`, `HIDDEN`).
- Trong `MyPostDetailPage.tsx`:
  - Xem chi tiết: `GET /api/v1/items/{id}`.
  - Xóa/ẩn bài: `DELETE /api/v1/items/{id}`.
  - Xử lý đề xuất của bạn học: Trong `BuyerRequestQueue.tsx`, nút "Chấp nhận" / "Từ chối" gọi `PUT /api/v1/exchange-requests/{requestId}/decision` với `{ accept: boolean }` (true = Chấp nhận, false = Từ chối).
  - Tải danh sách yêu cầu cho bài đăng: Gọi `GET /api/v1/me/exchange-requests?direction=RECEIVED` và lọc theo `targetItemId` tương ứng để nạp vào `BuyerRequestQueue`.
  - Quản lý trạng thái bài: Nút "Ẩn bài" gọi `DELETE /api/v1/items/{id}` (chuyển trạng thái sang `HIDDEN`).
  - Hiển thị ảnh: Sử dụng URL ảnh tương đối kết hợp `ENV.API_BASE_URL` hoặc ảnh mock, kèm fallback placeholder nếu ảnh chưa tải được.

#### 5.7. Đồng Bộ Mock Adapter (`src/mocks/`)
- Mở rộng `mockService.ts` và `mockAdapter.ts`:
  - `GET /api/v1/item-catalog` trả về mock catalog.
  - `GET /api/v1/items` hỗ trợ lọc và trả về cấu trúc `ItemPage`.
  - `GET /api/v1/items/{id}` trả về item tương ứng.
  - `POST /api/v1/items` & `POST /api/v1/items/{id}/images` lưu trữ bài đăng tạm trong bộ nhớ mock.
  - `GET /api/v1/me`, `PUT /api/v1/me`, `POST /api/v1/me/change-password`, `GET /api/v1/me/reputation`.
  - `GET /api/v1/me/items` trả về danh sách bài của user hiện tại.
  - `PUT /api/v1/exchange-requests/{requestId}/decision` cập nhật trạng thái yêu cầu đổi.

---

### 6. Những Chi Tiết Dành Cho Kỹ Sư Thực Thi (What's Left to the Builder)
- Các micro-state hiển thị (Skeleton loading, Empty state, Toast thông báo lỗi/thành công chi tiết).
- Helper hàm ánh xạ giữa enum Frontend (ví dụ `TRAO_DOI`, `BAN`, `TANG`) sang enum Backend (`EXCHANGE`, `SALE`, `GIVEAWAY`) và ngược lại.
- Thiết lập quy tắc invalidation cache của TanStack Query để khi đăng tin, sửa bài hay duyệt đề xuất thì danh sách tương ứng tự động refresh mà không cần tải lại trang.
