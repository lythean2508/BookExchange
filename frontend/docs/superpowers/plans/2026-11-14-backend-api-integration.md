# Backend API Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cấu hình và kết nối toàn diện các API Backend từ OpenAPI spec (`bookexchange-openapi.json`) vào các màn hình Frontend UniPass đã có (Auth, Trang chủ, Chi tiết bài, Đăng tin, Hồ sơ & Quản lý bài), chuẩn hóa qua Interceptor Adapter và đồng bộ Mock Adapter.

**Architecture:** Triển khai Interceptor Adapter bọc DTO thô của Spring Boot sang `ApiResponse<T>` và `PaginatedResponse<T>`, chuẩn hóa endpoints theo OpenAPI spec, kết nối TanStack Query hooks vào các UI component hiện có và đồng bộ toàn diện mock service.

**Tech Stack:** React 19, TypeScript strict, TanStack Query v5, Axios, Vite, Tailwind CSS.

**Spec:** `docs/superpowers/specs/2026-11-14-backend-api-integration-design.md`

## Global Constraints
- Strictly follow project standards in `.agent/rules/API_CONVENTIONS.md` and `.agent/rules/CODE_CONVENTIONS.md`.
- No direct `axiosClient` calls from UI components; encapsulate in feature api files and custom TanStack Query hooks.
- 100% strict TypeScript typing without `any`.
- Keep compatibility with both `VITE_USE_MOCK=true` and live server mode seamlessly.
- Verification command for each task: `npm run build` (`tsc -b && vite build`).

## Review Focus
- Spring Boot direct DTO: `responseNormalize` must wrap plain objects in `{ success: true, message: 'Thành công', data: T, timestamp }`.
- Pagination mapping: `ItemPage` with `{ content, totalElements, totalPages, page, size }` must map to `PaginatedResponse<T>` with `meta: { totalItems, limit, page, totalPages, hasNextPage, hasPrevPage }`.
- Auth token handling: `Token` DTO has `accessToken` but no `user`; `useLogin` must fetch `GET /api/v1/me` to hydrate `AuthContext`.
- Register required fields: `RegisterRequest` must provide `studentCode` and `universityId` to prevent 400 Bad Request.
- Exchange proposal payload: `ExchangeCreate` must send `offeredItemId` for `EXCHANGE`, `null` for `GIVEAWAY/SALE`, and note text.

---

### Task 1: Core API & Response Interceptor Adapter

**Files:**
- Modify: `src/api/endpoints.ts`
- Modify: `src/api/interceptors/responseNormalize.ts`
- Modify: `src/api/axiosClient.ts`

**Interfaces:**
- Produces:
  - `ENDPOINTS` matching OpenAPI routes (`/auth/*`, `/items/*`, `/item-catalog`, `/me/*`, `/exchange-requests/*`)
  - `normalizeApiResponse<T>(data: unknown): ApiResponse<T> | PaginatedResponse<T>`

- [ ] **Step 1: Update `src/api/endpoints.ts` to match OpenAPI paths**
  Map `/items`, `/item-catalog`, `/items/{itemId}/exchange-requests`, `/exchange-requests/{requestId}/decision`, `/me`, `/me/items`, `/me/change-password`, `/me/reputation`, and `/me/exchange-requests`.

- [ ] **Step 2: Enhance `src/api/interceptors/responseNormalize.ts`**
  Add helper to inspect successful response payload. If it contains `content` array and `totalElements`, format as `PaginatedResponse<T>`. Otherwise, wrap payload in `ApiResponse<T>` if not already wrapped.

- [ ] **Step 3: Update `src/api/axiosClient.ts` response interceptor**
  Apply `normalizeApiResponse` before returning response data.

- [ ] **Step 4: Verify build**
  Run: `npm run build`
  Expected: PASS

- [ ] **Step 5: Commit changes**
  Run: `git add src/api/` and `git commit -m "feat(api): configure openapi endpoints and response normalization adapter"`

---

### Task 2: Auth Feature Alignment & User Profile Hydration

**Files:**
- Modify: `src/features/auth/types/index.ts`
- Modify: `src/features/auth/api/authApi.ts`
- Modify: `src/features/auth/pages/RegisterPage.tsx`
- Modify: `src/features/auth/hooks/useRegister.ts`
- Modify: `src/features/auth/hooks/useLogin.ts`

**Interfaces:**
- Consumes: `ENDPOINTS.AUTH.*`, `ENDPOINTS.ME.PROFILE`
- Produces: `RegisterRequest` with `studentCode: string; universityId: number;`, `useLogin` that queries `/me` and stores authenticated user

- [ ] **Step 1: Update Auth types in `src/features/auth/types/index.ts`**
  Add `studentCode: string; universityId: number;` to `RegisterRequest`. Add `Profile` interface matching OpenAPI schema.

- [ ] **Step 2: Add MSSV and University selection in `src/features/auth/pages/RegisterPage.tsx`**
  Add `studentCode` state & input field, add default `universityId: 1` (ĐHQG-HCM) and validate `studentCode.trim().length >= 4`.

- [ ] **Step 3: Update `useLogin.ts` to hydrate profile via `GET /api/v1/me`**
  On successful login token receipt, call `axiosClient.get(ENDPOINTS.ME.PROFILE)` with token, map `Profile` fields (`userId`, `fullName`, `email`, `studentCode`, `trustScore`, `role`) to `AuthUser`, and pass to `login(userData, token)`.

- [ ] **Step 4: Verify build**
  Run: `npm run build`
  Expected: PASS

- [ ] **Step 5: Commit changes**
  Run: `git add src/features/auth/` and `git commit -m "feat(auth): align register fields with openapi and hydrate profile on login"`

---

### Task 3: Catalog & Home Feed Integration

**Files:**
- Create: `src/features/posts/types/catalog.ts`
- Modify: `src/features/posts/types/index.ts`
- Create: `src/features/posts/api/catalogApi.ts`
- Create: `src/features/posts/hooks/useItemCatalog.ts`
- Create: `src/features/posts/hooks/useItemsQuery.ts`
- Modify: `src/pages/Home/components/BarterSection.tsx`
- Modify: `src/pages/Home/components/FreeCornerSection.tsx`
- Modify: `src/pages/Home/components/SubjectMarketSection.tsx`

**Interfaces:**
- Consumes: `ENDPOINTS.ITEMS.CATALOG`, `ENDPOINTS.ITEMS.LIST`
- Produces: `useItemCatalog()`, `useItemsQuery(params: { type?: string; category?: string; page?: number; size?: number })`

- [ ] **Step 1: Define Catalog types in `src/features/posts/types/catalog.ts`**
  Interfaces for `ItemCatalog`, `CategoryItem`, `UniversityItem`, `CampusItem`. Export from `src/features/posts/types/index.ts`.

- [ ] **Step 2: Create `catalogApi.ts` & `useItemCatalog.ts`**
  Implement `catalogApi.getCatalog()` calling `GET /item-catalog`. Create TanStack Query hook `useItemCatalog()`.

- [ ] **Step 3: Create `useItemsQuery.ts`**
  Implement TanStack Query hook calling `GET /items` with query parameters (`type: EXCHANGE | SALE | GIVEAWAY`, `category`, `page`, `size`).

- [ ] **Step 4: Wire hooks into Home Page components**
  Connect `BarterSection.tsx` to `useItemsQuery({ type: 'EXCHANGE' })`, `FreeCornerSection.tsx` to `useItemsQuery({ type: 'GIVEAWAY' })`, and `SubjectMarketSection.tsx` to `useItemsQuery({ type: 'SALE' })`. Maintain loading skeletons and empty states.

- [ ] **Step 5: Verify build**
  Run: `npm run build`
  Expected: PASS

- [ ] **Step 6: Commit changes**
  Run: `git add src/features/posts/ src/pages/Home/` and `git commit -m "feat(home): integrate item catalog and public items feed"`

---

### Task 4: Post Detail & Exchange Request Proposal

**Files:**
- Create: `src/features/posts/types/exchange.ts`
- Modify: `src/features/posts/types/index.ts`
- Create: `src/features/posts/api/exchangeApi.ts`
- Create: `src/features/posts/hooks/useItemDetail.ts`
- Create: `src/features/posts/hooks/useCreateExchangeRequest.ts`
- Modify: `src/features/posts/pages/ProductDetailPage.tsx`

**Interfaces:**
- Consumes: `ENDPOINTS.ITEMS.DETAIL`, `ENDPOINTS.EXCHANGE.CREATE`
- Produces: `useItemDetail(id)`, `useCreateExchangeRequest()`

- [ ] **Step 1: Define Exchange types in `src/features/posts/types/exchange.ts`**
  Interfaces for `ExchangeCreate`, `ExchangeRequest`, `ExchangeDecision`, `ExchangeItem`.

- [ ] **Step 2: Create `exchangeApi.ts` and Query/Mutation hooks**
  Implement `exchangeApi.createRequest(itemId, payload: ExchangeCreate)` and `useCreateExchangeRequest()`. Implement `useItemDetail(id)` calling `GET /items/{id}`.

- [ ] **Step 3: Connect `ProductDetailPage.tsx` and Barter Modal**
  Load post data using `useItemDetail(activeId)`. In the Barter Modal, fetch user's available items via `GET /api/v1/me/items?status=AVAILABLE` to select `offeredItemId` when post is `EXCHANGE`; omit dropdown when `GIVEAWAY` or `SALE`. On submit, call `createExchangeRequest`.

- [ ] **Step 4: Verify build**
  Run: `npm run build`
  Expected: PASS

- [ ] **Step 5: Commit changes**
  Run: `git add src/features/posts/` and `git commit -m "feat(posts): integrate item detail and barter proposal request flow"`

---

### Task 5: Create Post & Multi-Image Upload Integration

**Files:**
- Create: `src/features/posts/hooks/useUploadItemImages.ts`
- Modify: `src/features/posts/api/postApi.ts`
- Modify: `src/features/posts/pages/CreatePostPage.tsx`

**Interfaces:**
- Consumes: `ENDPOINTS.ITEMS.CREATE`, `ENDPOINTS.ITEMS.UPLOAD_IMAGES`
- Produces: `postApi.createPost`, `postApi.uploadImages`, `useUploadItemImages`

- [ ] **Step 1: Implement `uploadImages` in `postApi.ts` and `useUploadItemImages.ts`**
  Accept `(id: number | string, files: File[])`, create `FormData`, and call `POST /items/{id}/images` with `multipart/form-data`.

- [ ] **Step 2: Connect `CreatePostPage.tsx` to 2-step API flow**
  Map form inputs to `ItemRequest` payload (`title`, `description`, `category`, `type: 'EXCHANGE' | 'SALE' | 'GIVEAWAY'`, `price`, `itemCondition: conditionPercent`, `universityId: 1`). Upon item creation success, upload selected images and navigate to `/posts/:id`.

- [ ] **Step 3: Verify build**
  Run: `npm run build`
  Expected: PASS

- [ ] **Step 4: Commit changes**
  Run: `git add src/features/posts/` and `git commit -m "feat(posts): wire create post and image upload flow"`

---

### Task 6: Profile, My Items & Exchange Request Decisions

**Files:**
- Create: `src/features/profile/types/index.ts`
- Create: `src/features/profile/api/profileApi.ts`
- Create: `src/features/profile/hooks/useMyProfile.ts`
- Create: `src/features/profile/hooks/useUpdateProfile.ts`
- Create: `src/features/profile/hooks/useChangePassword.ts`
- Create: `src/features/profile/hooks/useMyReputation.ts`
- Create: `src/features/profile/hooks/useMyItems.ts`
- Create: `src/features/posts/hooks/useDecideExchange.ts`
- Modify: `src/features/profile/pages/UserProfileOverviewPage.tsx`
- Modify: `src/features/profile/pages/UserProfileSecurityPage.tsx`
- Modify: `src/features/profile/pages/UserProfilePostsPage.tsx`
- Modify: `src/features/posts/pages/MyPostDetailPage.tsx`
- Modify: `src/features/posts/components/manage/BuyerRequestQueue.tsx`

**Interfaces:**
- Consumes: `ENDPOINTS.ME.*`, `ENDPOINTS.EXCHANGE.DECISION`, `ENDPOINTS.EXCHANGE.MY_EXCHANGES`
- Produces: Complete hooks for user profile, security, and incoming exchange decisions

- [ ] **Step 1: Create Profile API & Hooks**
  Implement `profileApi.getProfile()`, `updateProfile(payload)`, `changePassword(payload)`, `getReputation()`, and `getMyItems(params)`. Create corresponding hooks `useMyProfile`, `useUpdateProfile`, `useChangePassword`, `useMyReputation`, `useMyItems`.

- [ ] **Step 2: Wire Profile Pages**
  Connect `UserProfileOverviewPage.tsx` with `useMyProfile` and `useMyReputation`. Connect `UserProfileSecurityPage.tsx` with `useChangePassword`. Connect `UserProfilePostsPage.tsx` with `useMyItems` (supporting status filter tabs).

- [ ] **Step 3: Connect `MyPostDetailPage.tsx` and `BuyerRequestQueue.tsx`**
  Call `useMyItems` or item detail. Fetch incoming requests via `GET /api/v1/me/exchange-requests?direction=RECEIVED` filtered by `targetItemId`. Create `useDecideExchange` sending `{ accept: boolean }` to `PUT /exchange-requests/{requestId}/decision`. Wire Accept / Reject buttons in `BuyerRequestQueue.tsx`. Wire hide action to `DELETE /items/{id}`.

- [ ] **Step 4: Verify build**
  Run: `npm run build`
  Expected: PASS

- [ ] **Step 5: Commit changes**
  Run: `git add src/features/profile/ src/features/posts/` and `git commit -m "feat(profile): integrate profile, my items, and exchange decision handling"`

---

### Task 7: Comprehensive Mock Adapter Synchronization

**Files:**
- Modify: `src/mocks/mockService.ts`
- Modify: `src/api/interceptors/mockAdapter.ts`

**Interfaces:**
- Produces: Complete mock responses for all Task 1-6 endpoints with OpenAPI-compatible DTO structures

- [ ] **Step 1: Update mock data & service in `src/mocks/mockService.ts`**
  Add mock handlers for:
  - `GET /item-catalog`
  - `GET /items` (with type filtering and pagination)
  - `GET /items/{id}`
  - `POST /items` & `POST /items/{id}/images`
  - `POST /items/{itemId}/exchange-requests`
  - `GET /me/exchange-requests`
  - `PUT /exchange-requests/{requestId}/decision`
  - `GET /me`, `PUT /me`, `POST /me/change-password`, `GET /me/reputation`, `GET /me/items`

- [ ] **Step 2: Update `src/api/interceptors/mockAdapter.ts`**
  Map routes to `mockService` methods when `VITE_USE_MOCK=true`.

- [ ] **Step 3: Verify build with mock adapter active**
  Run: `npm run build`
  Expected: PASS

- [ ] **Step 4: Commit changes**
  Run: `git add src/mocks/ src/api/interceptors/mockAdapter.ts` and `git commit -m "feat(mocks): synchronize mock adapter with openapi schemas"`
