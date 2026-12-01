import axios, { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import {
  mockAuthService,
  mockPostService,
  mockSystemService,
  mockCatalogService,
  mockItemService,
  mockExchangeService,
  mockProfileService,
  mockAdminService,
  mockReportService,
  mockReviewService,
  mockChatService,
} from '@/mocks/mockService';

const parsePayload = (data: unknown) => {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }
  return data;
};

/**
 * Custom Axios Adapter: Chặn và phản hồi mock data tự động khi VITE_USE_MOCK=true
 * Giúp các API Services trong features không phải viết lặp if (ENV.USE_MOCK)
 */
export const createMockAdapter = (): AxiosAdapter => {
  return async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
    const method = (config.method || 'get').toUpperCase();
    const url = config.url || '';

    // Chuẩn hóa đường dẫn: lược bỏ domain và query param
    let path = url.split('?')[0];
    if (path.startsWith('http://') || path.startsWith('https://')) {
      try {
        const parsed = new URL(path);
        path = parsed.pathname;
      } catch {
        // Giữ nguyên path nếu URL parse lỗi
      }
    }
    // Lược bỏ prefix /api/v1 nếu có
    path = path.replace(/^\/api\/v1/, '');

    const payload = parsePayload(config.data);
    let mockResult: unknown = null;
    let matched = false;

    // 1. SYSTEM
    if (method === 'GET' && path === '/health') {
      mockResult = await mockSystemService.checkHealth();
      matched = true;
    }
    // 2. AUTH
    else if (method === 'POST' && path === '/auth/login') {
      mockResult = await mockAuthService.login(payload);
      matched = true;
    } else if (method === 'POST' && path === '/auth/register') {
      mockResult = await mockAuthService.register(payload);
      matched = true;
    } else if (method === 'POST' && path === '/auth/verify-email') {
      mockResult = await mockAuthService.verifyEmail(payload);
      matched = true;
    } else if (method === 'POST' && path === '/auth/resend-verification') {
      mockResult = await mockAuthService.resendVerification(payload);
      matched = true;
    } else if (method === 'POST' && path === '/auth/forgot-password') {
      mockResult = await mockAuthService.forgotPassword(payload);
      matched = true;
    } else if (method === 'POST' && path === '/auth/reset-password') {
      mockResult = await mockAuthService.resetPassword(payload);
      matched = true;
    }
    // 3. CATALOG
    else if (method === 'GET' && path === '/item-catalog') {
      mockResult = await mockCatalogService.getCatalog();
      matched = true;
    }
    // 4. ITEMS & EXCHANGE REQUESTS
    else if (method === 'GET' && path === '/items') {
      mockResult = await mockItemService.getItems(config.params);
      matched = true;
    } else if (method === 'POST' && path === '/items') {
      mockResult = await mockItemService.createItem(payload);
      matched = true;
    } else if (method === 'POST' && path.match(/^\/items\/([^/]+)\/images$/)) {
      const match = path.match(/^\/items\/([^/]+)\/images$/);
      const id = match ? match[1] : '';
      mockResult = await mockItemService.uploadImages(id);
      matched = true;
    } else if (method === 'DELETE' && path.match(/^\/items\/([^/]+)\/images\/([^/]+)$/)) {
      const match = path.match(/^\/items\/([^/]+)\/images\/([^/]+)$/);
      mockResult = await mockItemService.deleteItemImage(
        match ? match[1] : '',
        match ? match[2] : ''
      );
      matched = true;
    } else if (method === 'PUT' && path.match(/^\/items\/([^/]+)\/images\/([^/]+)\/thumbnail$/)) {
      const match = path.match(/^\/items\/([^/]+)\/images\/([^/]+)\/thumbnail$/);
      mockResult = await mockItemService.setThumbnailImage(
        match ? match[1] : '',
        match ? match[2] : ''
      );
      matched = true;
    } else if (method === 'POST' && path.match(/^\/items\/([^/]+)\/exchange-requests$/)) {
      const match = path.match(/^\/items\/([^/]+)\/exchange-requests$/);
      const id = match ? match[1] : '';
      mockResult = await mockExchangeService.createRequest(id, payload);
      matched = true;
    } else if (method === 'GET' && path.match(/^\/items\/([^/]+)$/)) {
      const match = path.match(/^\/items\/([^/]+)$/);
      const id = match ? match[1] : '';
      mockResult = await mockItemService.getItemDetail(id);
      matched = true;
    } else if (method === 'PUT' && path.match(/^\/items\/([^/]+)$/)) {
      const match = path.match(/^\/items\/([^/]+)$/);
      const id = match ? match[1] : '';
      mockResult = await mockItemService.updateItem(id, payload);
      matched = true;
    } else if (method === 'PATCH' && path.match(/^\/items\/([^/]+)$/)) {
      const match = path.match(/^\/items\/([^/]+)$/);
      const id = match ? match[1] : '';
      mockResult = await mockItemService.updateItemStatus(id, payload.status);
      matched = true;
    } else if (method === 'DELETE' && path.match(/^\/items\/([^/]+)$/)) {
      const match = path.match(/^\/items\/([^/]+)$/);
      const id = match ? match[1] : '';
      mockResult = await mockItemService.deleteItem(id);
      matched = true;
    }
    // 5. EXCHANGES & DECISIONS
    else if (method === 'GET' && path === '/me/exchange-requests') {
      mockResult = await mockExchangeService.getMyExchanges(config.params);
      matched = true;
    } else if (method === 'GET' && path.match(/^\/exchange-requests\/([^/]+)$/)) {
      const match = path.match(/^\/exchange-requests\/([^/]+)$/);
      mockResult = await mockExchangeService.getExchangeDetail(match ? match[1] : '');
      matched = true;
    } else if (method === 'PUT' && path.match(/^\/exchange-requests\/([^/]+)\/decision$/)) {
      const match = path.match(/^\/exchange-requests\/([^/]+)\/decision$/);
      const requestId = match ? match[1] : '';
      mockResult = await mockExchangeService.decideRequest(requestId, payload.accept);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'POST') &&
      path.match(/^\/exchange-requests\/([^/]+)\/cancellation$/)
    ) {
      const match = path.match(/^\/exchange-requests\/([^/]+)\/cancellation$/);
      const requestId = match ? match[1] : '';
      mockResult = await mockExchangeService.cancelRequest(requestId);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'POST') &&
      path.match(/^\/exchange-requests\/([^/]+)\/(confirmation|completion)$/)
    ) {
      const match = path.match(/^\/exchange-requests\/([^/]+)\/(confirmation|completion)$/);
      const requestId = match ? match[1] : '';
      mockResult = await mockExchangeService.confirmHandover(requestId);
      matched = true;
    } else if (
      method === 'POST' &&
      path.match(/^\/exchange-requests\/([^/]+)\/reviews?$/)
    ) {
      const match = path.match(/^\/exchange-requests\/([^/]+)\/reviews?$/);
      const requestId = match ? match[1] : '';
      mockResult = await mockExchangeService.submitReview(requestId, payload);
      matched = true;
    }
    // 5.5. MEMBER REPORTS, USER REVIEWS & CONVERSATIONS
    else if (method === 'POST' && path === '/reports') {
      mockResult = await mockReportService.createReport(payload);
      matched = true;
    } else if (method === 'GET' && path === '/me/reports') {
      mockResult = await mockReportService.getMyReports(config.params);
      matched = true;
    } else if (method === 'GET' && path.match(/^\/users\/([^/]+)\/reviews$/)) {
      const match = path.match(/^\/users\/([^/]+)\/reviews$/);
      mockResult = await mockReviewService.getUserReviews(
        match ? match[1] : '',
        config.params
      );
      matched = true;
    } else if (method === 'POST' && path === '/conversations') {
      mockResult = await mockChatService.createOrGetConversation(payload);
      matched = true;
    } else if (method === 'GET' && path === '/me/conversations') {
      mockResult = await mockChatService.getMyConversations(config.params);
      matched = true;
    } else if (method === 'GET' && path.match(/^\/conversations\/([^/]+)$/)) {
      const match = path.match(/^\/conversations\/([^/]+)$/);
      mockResult = await mockChatService.getConversationDetail(match ? match[1] : '');
      matched = true;
    } else if (method === 'GET' && path.match(/^\/conversations\/([^/]+)\/messages$/)) {
      const match = path.match(/^\/conversations\/([^/]+)\/messages$/);
      mockResult = await mockChatService.getMessages(
        match ? match[1] : '',
        config.params
      );
      matched = true;
    } else if (method === 'POST' && path.match(/^\/conversations\/([^/]+)\/messages$/)) {
      const match = path.match(/^\/conversations\/([^/]+)\/messages$/);
      mockResult = await mockChatService.sendMessage(match ? match[1] : '', payload);
      matched = true;
    } else if (method === 'PUT' && path.match(/^\/conversations\/([^/]+)\/read-receipt$/)) {
      const match = path.match(/^\/conversations\/([^/]+)\/read-receipt$/);
      mockResult = await mockChatService.markAsRead(match ? match[1] : '', payload);
      matched = true;
    }
    // 6. ME & PROFILE
    else if (method === 'GET' && path === '/me') {
      mockResult = await mockProfileService.getProfile();
      matched = true;
    } else if (method === 'PUT' && path === '/me') {
      mockResult = await mockProfileService.updateProfile(payload);
      matched = true;
    } else if (method === 'POST' && path === '/me/change-password') {
      mockResult = await mockProfileService.changePassword(payload);
      matched = true;
    } else if (method === 'GET' && path === '/me/reputation') {
      mockResult = await mockProfileService.getReputation();
      matched = true;
    } else if (method === 'GET' && path === '/me/items') {
      mockResult = await mockProfileService.getMyItems(config.params);
      matched = true;
    }
    // 6.5. ADMIN
    else if (method === 'GET' && path === '/admin/dashboard/stats') {
      mockResult = await mockAdminService.getDashboardStats(config.params);
      matched = true;
    } else if (method === 'GET' && path === '/admin/items') {
      mockResult = await mockAdminService.getPendingItems(config.params);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'PATCH' || method === 'POST') &&
      path.match(/^\/admin\/items\/([^/]+)\/moderation$/)
    ) {
      const match = path.match(/^\/admin\/items\/([^/]+)\/moderation$/);
      const id = match ? match[1] : '';
      if (id === 'batch') {
        mockResult = await mockAdminService.batchModerateItems(payload);
      } else {
        mockResult = await mockAdminService.moderateItem(id, payload);
      }
      matched = true;
    } else if (method === 'GET' && path === '/admin/reports') {
      mockResult = await mockAdminService.getViolationReports(config.params);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'PATCH' || method === 'POST') &&
      path.match(/^\/admin\/reports\/([^/]+)\/(action|moderation)$/)
    ) {
      const match = path.match(/^\/admin\/reports\/([^/]+)\/(action|moderation)$/);
      const id = match ? match[1] : '';
      mockResult = await mockAdminService.handleViolationReport(id, payload);
      matched = true;
    } else if (method === 'GET' && path === '/admin/users') {
      mockResult = await mockAdminService.getAdminUsers(config.params);
      matched = true;
    } else if (method === 'GET' && path.match(/^\/admin\/users\/([^/]+)$/)) {
      const match = path.match(/^\/admin\/users\/([^/]+)$/);
      const id = match ? match[1] : '';
      mockResult = await mockAdminService.getAdminUserDetail(id);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'PATCH' || method === 'POST') &&
      path.match(/^\/admin\/users\/([^/]+)\/action$/)
    ) {
      const match = path.match(/^\/admin\/users\/([^/]+)\/action$/);
      const id = match ? match[1] : '';
      mockResult = await mockAdminService.handleAdminUserAction(id, payload);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'PATCH' || method === 'POST') &&
      path.match(/^\/admin\/users\/([^/]+)\/note$/)
    ) {
      const match = path.match(/^\/admin\/users\/([^/]+)\/note$/);
      const id = match ? match[1] : '';
      mockResult = await mockAdminService.updateAdminUserNote(id, payload);
      matched = true;
    } else if (method === 'GET' && path === '/admin/catalog/subjects') {
      mockResult = await mockAdminService.getCatalogOverview(config.params);
      matched = true;
    } else if (method === 'POST' && path === '/admin/catalog/subjects') {
      mockResult = await mockAdminService.createSubject(payload);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'PATCH') &&
      path.match(/^\/admin\/catalog\/subjects\/([^/]+)$/)
    ) {
      const match = path.match(/^\/admin\/catalog\/subjects\/([^/]+)$/);
      const id = match ? match[1] : '';
      mockResult = await mockAdminService.updateSubject(id, payload);
      matched = true;
    } else if (method === 'POST' && path === '/admin/catalog/categories') {
      mockResult = await mockAdminService.createCategoryGroup(payload);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'PATCH') &&
      path.match(/^\/admin\/catalog\/categories\/([^/]+)$/)
    ) {
      const match = path.match(/^\/admin\/catalog\/categories\/([^/]+)$/);
      const id = match ? match[1] : '';
      mockResult = await mockAdminService.updateCategoryGroup(id, payload);
      matched = true;
    } else if (
      (method === 'PUT' || method === 'PATCH' || method === 'POST') &&
      path.match(/^\/admin\/catalog\/suggestions\/([^/]+)\/decision$/)
    ) {
      const match = path.match(/^\/admin\/catalog\/suggestions\/([^/]+)\/decision$/);
      const id = match ? match[1] : '';
      mockResult = await mockAdminService.decideCatalogSuggestion(id, payload);
      matched = true;
    } else if (method === 'GET' && path === '/admin/logs') {
      mockResult = await mockAdminService.getAuditLogs(config.params);
      matched = true;
    }
    // 7. LEGACY POSTS MODULE COMPATIBILITY
    else if (method === 'GET' && path.startsWith('/posts/my-posts/')) {
      const id = path.replace('/posts/my-posts/', '');
      mockResult = await mockPostService.getMyPostManageDetail(id);
      matched = true;
    } else if (method === 'PATCH' && path.match(/^\/posts\/([^/]+)\/status$/)) {
      const match = path.match(/^\/posts\/([^/]+)\/status$/);
      const id = match ? match[1] : '';
      mockResult = await mockPostService.updatePostStatus(id, payload.status);
      matched = true;
    } else if (method === 'DELETE' && path.match(/^\/posts\/([^/]+)$/)) {
      const match = path.match(/^\/posts\/([^/]+)$/);
      const id = match ? match[1] : '';
      mockResult = await mockPostService.deletePost(id);
      matched = true;
    } else if (method === 'POST' && path === '/posts') {
      mockResult = await mockPostService.createPost(payload);
      matched = true;
    }

    // Nếu khớp mock route thì trả về dữ liệu mock giả lập mạng
    if (matched) {
      return {
        data: mockResult,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      };
    }

    // Nếu không khớp route mock nào: chuyển tiếp sang HTTP network adapter mặc định
    const defaultAdapter = axios.getAdapter
      ? axios.getAdapter(axios.defaults.adapter)
      : (axios.defaults.adapter as AxiosAdapter);
    return defaultAdapter(config);
  };
};
