import {
  ApiResponse,
  PaginatedResponse,
  ApiMessageResponse,
  HealthCheckResponse,
  MemberReportDTO,
  CreateMemberReportRequest,
  ReceivedReviewsResponse,
  ConversationDTO,
  ConversationCreateRequest,
  ChatMessageCursorPage,
  ChatMessageDTO,
  ChatMessageCreateRequest,
  ReadReceiptRequest,
} from '@/types/api';
import {
  MyPostDetailData,
  PostStatus,
  CreatePostDTO,
  Post,
  BackendItem,
  ItemRequest,
  ItemCatalog,
  ItemImageDTO,
  ExchangeRequest,
  ExchangeCreate,
  GetItemsParams,
} from '@/features/posts/types';
import {
  RegisterRequest,
  LoginRequest,
  VerifyRequest,
  EmailRequest,
  ResetRequest,
  AuthTokenResponse,
  UserProfileDTO,
} from '@/features/auth/types';
import { ChangePasswordRequest, UpdateProfileRequest, UserReputationDTO } from '@/features/profile/types';
import { tokenStorage } from '@/utils/tokenStorage';
import { mockMyPostDetail } from './data/mockPosts';
import { mockUsers, defaultMockUser, ADMIN_DEMO_CREDENTIALS } from './data/auth/mockUsers';
import { mockListItems } from './data/mockListItems';
import { mockOffersData } from './data/mockOffers';
import { buildMockAdminStats } from './data/mockDashboardStats';
import { MOCK_ADMIN_PENDING_POSTS } from './data/mockAdminPendingPosts';
import {
  DISMISSED_REPORT_HISTORY_OFFSET,
  MOCK_ADMIN_REPORTS,
  RESOLVED_REPORT_HISTORY_OFFSET,
} from './data/mockAdminReports';
import {
  MOCK_ADMIN_USERS,
  USER_COUNTS_BASELINE_OFFSETS,
} from './data/mockAdminUsers';
import {
  MOCK_ADMIN_CATALOG_SUGGESTIONS,
  MOCK_ADMIN_CATEGORY_GROUPS,
  MOCK_ADMIN_SUBJECTS,
  SUBJECTS_BASELINE_OFFSET,
  SUGGESTIONS_BASELINE_OFFSET,
} from './data/mockAdminCatalog';
import { MOCK_ADMIN_AUDIT_LOGS } from './data/mockAdminLogs';
import {
  AdminAuditCategoryCounts,
  AdminAuditFilter,
  AdminAuditListResponseData,
  AdminAuditLogItem,
  AdminBatchModerationPayload,
  AdminCatalogFilter,
  AdminCatalogOverviewResponse,
  AdminCategoryFormPayload,
  AdminCategoryGroupItem,
  AdminDashboardFilter,
  AdminDashboardStats,
  AdminModerationPayload,
  AdminPendingCategoryCounts,
  AdminPendingPost,
  AdminPendingPostFilter,
  AdminPendingPostsResponseData,
  AdminReportActionPayload,
  AdminReportFilter,
  AdminReportListResponseData,
  AdminReportSanctionAction,
  AdminReportStatusCounts,
  AdminStudentCatalogSuggestion,
  AdminSubjectFormPayload,
  AdminSubjectItem,
  AdminSuggestionDecisionPayload,
  AdminUserActionPayload,
  AdminUserFilter,
  AdminUserItem,
  AdminUserListResponseData,
  AdminUserNotePayload,
  AdminUserStatusCounts,
  AdminViolationReport,
} from '@/features/admin/types';
import { mockMainCategories } from './data/ui/categories';

export const delay = (ms = 400): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const createMockSuccessResponse = <T>(data: T, message = 'Thành công'): ApiResponse<T> => ({
  success: true,
  message,
  data,
  timestamp: new Date().toISOString(),
});

export const createMockPaginatedResponse = <T>(
  data: T[],
  page = 0,
  limit = 10,
  message = 'Thành công'
): PaginatedResponse<T> => {
  const totalItems = data.length;
  const totalPages = Math.ceil(totalItems / limit) || 1;
  const startIndex = page * limit;
  const paginatedData = data.slice(startIndex, startIndex + limit);

  return {
    success: true,
    message,
    data: paginatedData,
    meta: {
      page,
      limit,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages - 1,
      hasPrevPage: page > 0,
    },
    timestamp: new Date().toISOString(),
  };
};

// In-memory store for post manage detail to simulate mutations
let inMemoryPostManageDetail: MyPostDetailData = { ...mockMyPostDetail };

export const mockPostService = {
  getMyPostManageDetail: async (id: string | number): Promise<ApiResponse<MyPostDetailData>> => {
    await delay(350);
    const postData: MyPostDetailData = {
      ...inMemoryPostManageDetail,
      id: String(id),
    };
    return createMockSuccessResponse(postData, 'Lấy chi tiết quản lý bài đăng thành công');
  },

  updatePostStatus: async (
    id: string | number,
    status: PostStatus
  ): Promise<ApiResponse<{ id: string; status: PostStatus }>> => {
    await delay(400);
    let badgeText = 'ĐANG HIỂN THỊ • PASS GẤP';
    if (status === 'COMPLETED') {
      badgeText = 'HOÀN TẤT • ĐÃ PASS';
    } else if (status === 'HIDDEN') {
      badgeText = 'TẠM ẨN TIN';
    } else if (status === 'AVAILABLE') {
      badgeText = 'ĐANG HIỂN THỊ • PASS GẤP';
    }

    inMemoryPostManageDetail = {
      ...inMemoryPostManageDetail,
      id: String(id),
      status,
      statusBadgeText: badgeText,
    };

    return createMockSuccessResponse(
      { id: String(id), status },
      status === 'COMPLETED'
        ? 'Đã đánh dấu bài đăng hoàn tất thành công!'
        : status === 'HIDDEN'
        ? 'Đã tạm ẩn bài đăng thành công!'
        : 'Đã mở hiển thị lại bài đăng thành công!'
    );
  },

  deletePost: async (id: string | number): Promise<ApiResponse<null>> => {
    await delay(400);
    return createMockSuccessResponse(null, `Đã xóa bài đăng #${id} thành công!`);
  },

  createPost: async (payload: CreatePostDTO): Promise<ApiResponse<Post>> => {
    await delay(450);
    const newId = `post-${Date.now()}`;
    const newPost: Post = {
      id: newId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      title: payload.title,
      description: payload.description,
      type: payload.type,
      status: 'AVAILABLE',
      price: payload.price || 0,
      targetExchangeItem: payload.targetExchangeItem,
      condition: payload.condition,
      conditionPercent: payload.conditionPercent || 90,
      images: payload.images,
      courseCode: payload.courseCode,
      university: payload.university,
      faculty: payload.faculty || 'Khoa CNTT',
      category: {
        id: payload.categoryId,
        name: payload.categoryId,
        slug: payload.categoryId.toLowerCase().replace(/\s+/g, '-'),
      },
      author: {
        id: 'user-uit-01',
        email: 'anly@uit.edu.vn',
        name: 'An Lý (UIT)',
        studentId: '21520123',
        school: 'UIT',
        reputationRating: 4.9,
        avatarInitial: 'A',
        role: 'STUDENT',
      },
      viewCount: 1,
      likesCount: 0,
    };

    return createMockSuccessResponse(newPost, 'Đăng bài viết mới thành công!');
  },
};

// ============================================================================
// MOCK SYSTEM SERVICE (Health Check)
// ============================================================================
export const mockSystemService = {
  checkHealth: async (): Promise<ApiResponse<HealthCheckResponse>> => {
    await delay(200);
    return createMockSuccessResponse<HealthCheckResponse>(
      {
        status: 'UP',
        database: 'CONNECTED',
        timestamp: new Date().toISOString(),
      },
      'Hệ thống và cơ sở dữ liệu hoạt động bình thường'
    );
  },
};

// ============================================================================
// MOCK AUTH SERVICE (Spring Boot Auth Flow)
// ============================================================================
export const mockAuthService = {
  register: async (payload: RegisterRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    await delay(450);
    return createMockSuccessResponse<ApiMessageResponse>(
      {
        message: `Đăng ký tài khoản thành công! Mã xác thực OTP đã được gửi về email ${payload.email}.`,
      },
      'Đăng ký tài khoản sinh viên thành công'
    );
  },

  login: async (payload: LoginRequest): Promise<ApiResponse<AuthTokenResponse>> => {
    await delay(400);

    const email = payload.email.trim().toLowerCase();
    if (
      email === ADMIN_DEMO_CREDENTIALS.email &&
      payload.password !== ADMIN_DEMO_CREDENTIALS.password
    ) {
      return Promise.reject({
        response: {
          status: 400,
          data: {
            success: false,
            statusCode: 400,
            errorCode: 'INVALID_CREDENTIALS',
            message: 'Mật khẩu tài khoản Admin không chính xác.',
            timestamp: new Date().toISOString(),
          },
        },
      });
    }

    const matched = mockUsers.find((u) => u.email.toLowerCase() === email);

    const user = matched || {
      ...defaultMockUser,
      id: `user-${Date.now()}`,
      email,
      name: email.split('@')[0] || 'Sinh viên UniPass',
    };

    const isAdmin = user.role === 'ADMIN';
    const tokenResponse: AuthTokenResponse = {
      accessToken: isAdmin
        ? `mock-jwt-token-admin-${Date.now()}`
        : `mock-jwt-token-${Date.now()}`,
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        school: user.school,
        role: isAdmin ? 'ADMIN' : 'MEMBER',
        status: 'ACTIVE',
        avatarInitial: user.avatarInitial || user.name.charAt(0).toUpperCase(),
        reputationRating: user.reputationRating || 5.0,
      },
    };

    return createMockSuccessResponse<AuthTokenResponse>(
      tokenResponse,
      'Đăng nhập thành công'
    );
  },

  verifyEmail: async (_payload: VerifyRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    await delay(400);
    return createMockSuccessResponse<ApiMessageResponse>(
      {
        message: 'Xác minh email thành công! Tài khoản của bạn đã được kích hoạt thành công.',
      },
      'Xác thực tài khoản thành công'
    );
  },

  resendVerification: async (payload: EmailRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    await delay(400);
    return createMockSuccessResponse<ApiMessageResponse>(
      {
        message: `Mã OTP xác minh mới đã được gửi đến email ${payload.email}.`,
      },
      'Gửi lại OTP xác minh thành công'
    );
  },

  forgotPassword: async (payload: EmailRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    await delay(400);
    return createMockSuccessResponse<ApiMessageResponse>(
      {
        message: `Yêu cầu thành công. Mã OTP đặt lại mật khẩu đã được gửi về ${payload.email}.`,
      },
      'Yêu cầu OTP đặt lại mật khẩu thành công'
    );
  },

  resetPassword: async (_payload: ResetRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    await delay(450);
    return createMockSuccessResponse<ApiMessageResponse>(
      {
        message: 'Đặt lại mật khẩu thành công! JWT cũ đã bị vô hiệu hóa, vui lòng đăng nhập lại.',
      },
      'Đổi mật khẩu thành công'
    );
  },
};

// ============================================================================
// MOCK CATALOG & ITEM SERVICE (OpenAPI Schemas)
// ============================================================================
export const mockCatalogService = {
  getCatalog: async (): Promise<ApiResponse<ItemCatalog>> => {
    await delay(250);
    return createMockSuccessResponse<ItemCatalog>({
      universities: [
        { id: 1, code: 'VNUHCM', name: 'Đại học Quốc gia TP.HCM' },
        { id: 2, code: 'UIT', name: 'ĐH Công nghệ Thông tin (UIT)' },
        { id: 3, code: 'HCMUT', name: 'ĐH Bách Khoa (HCMUT)' },
      ],
      campuses: [
        { id: 1, universityId: 1, name: 'Khu Đô thị ĐHQG-HCM (Dĩ An / Thủ Đức)' },
        { id: 2, universityId: 3, name: 'Cơ sở Quận 10' },
      ],
      categories: ['Công nghệ thông tin', 'Khoa học máy tính', 'Toán - Tin', 'Kinh tế & Quản lý', 'Ngoại ngữ'],
      subjects: [{id:1,universityId:1,code:'IT001',name:'Nhập môn lập trình'}],
    });
  },
};

export const inMemoryItems: BackendItem[] = [...mockListItems];

const resolveCategorySlugs = (categoryParam: string): string[] => {
  const normalized = categoryParam.trim().toLowerCase();
  const mainCat = mockMainCategories.find(
    (c) => c.slug.toLowerCase() === normalized || c.id.toLowerCase() === normalized
  );
  if (mainCat) {
    const childSlugs =
      mainCat.groups?.flatMap((g) => g.items.map((item) => item.slug.toLowerCase())) || [];
    return [mainCat.slug.toLowerCase(), ...childSlugs];
  }
  return [normalized];
};

export const mockItemService = {
  getItems: async (params?: GetItemsParams): Promise<PaginatedResponse<BackendItem>> => {
    await delay(300);
    let filtered = inMemoryItems.filter((item) => item.status === 'AVAILABLE');

    if (params?.type && params.type !== 'ALL') {
      filtered = filtered.filter((item) => item.type === params.type);
    }

    if (params?.category) {
      const targetSlugs = resolveCategorySlugs(params.category);
      filtered = filtered.filter((item) => {
        const itemCat = (item.category || '').toLowerCase();
        const itemCode = (item.courseCode || '').toLowerCase();
        return (
          targetSlugs.includes(itemCat) ||
          targetSlugs.some((slug) => itemCat.includes(slug) || slug.includes(itemCat)) ||
          targetSlugs.includes(itemCode)
        );
      });
    }

    if (params?.query) {
      const q = params.query.trim().toLowerCase();
      filtered = filtered.filter((item) => {
        const haystack = [
          item.title,
          item.description,
          item.courseCode,
          item.category,
          item.campusName,
          item.author?.fullName,
          item.author?.universityShort,
          item.desiredExchange,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    }

    if (params?.courseCode) {
      const courseQ = params.courseCode.trim().toLowerCase();
      filtered = filtered.filter((item) => {
        const code = (item.courseCode || '').toLowerCase();
        const title = item.title.toLowerCase();
        return code.includes(courseQ) || title.includes(courseQ);
      });
    }

    if (params?.campus) {
      const selectedCampuses = params.campus
        .split(',')
        .map((c) => c.trim().toLowerCase())
        .filter(Boolean);
      if (selectedCampuses.length > 0) {
        filtered = filtered.filter((item) =>
          selectedCampuses.includes((item.campusCode || '').toLowerCase())
        );
      }
    }

    if (params?.faculty) {
      const selectedFaculties = params.faculty
        .split(',')
        .map((f) => f.trim().toLowerCase())
        .filter(Boolean);
      if (selectedFaculties.length > 0) {
        filtered = filtered.filter((item) =>
          selectedFaculties.includes((item.faculty || '').toLowerCase())
        );
      }
    }

    if (params?.minPrice !== undefined) {
      filtered = filtered.filter((item) => (item.price ?? 0) >= params.minPrice!);
    }

    if (params?.maxPrice !== undefined) {
      filtered = filtered.filter((item) => (item.price ?? 0) <= params.maxPrice!);
    }

    if (params?.minCondition !== undefined) {
      filtered = filtered.filter((item) => (item.itemCondition ?? 0) >= params.minCondition!);
    }

    if (params?.maxCondition !== undefined) {
      filtered = filtered.filter((item) => (item.itemCondition ?? 100) <= params.maxCondition!);
    }

    if (params?.tag === 'urgent') {
      filtered = filtered.filter((item) => Boolean(item.isUrgent));
    }

    if (params?.sort === 'reputation') {
      filtered.sort(
        (a, b) => (b.author?.trustScore ?? 0) - (a.author?.trustScore ?? 0)
      );
    } else if (params?.sort === 'price_asc') {
      filtered.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    } else if (params?.sort === 'nearest') {
      const priority: Record<string, number> = {
        'ktx-b': 1,
        'ktx-a': 2,
        'thu-duc': 3,
        'lang-dh': 4,
      };
      filtered.sort(
        (a, b) =>
          (priority[a.campusCode || ''] ?? 99) - (priority[b.campusCode || ''] ?? 99)
      );
    } else {
      filtered.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return createMockPaginatedResponse(filtered, params?.page || 0, params?.size || 12);
  },

  getItemDetail: async (id: string | number): Promise<ApiResponse<BackendItem>> => {
    await delay(250);
    const matched = inMemoryItems.find((i) => String(i.itemId) === String(id));
    if (matched) {
      return createMockSuccessResponse(matched);
    }

    if (String(id) === inMemoryPostManageDetail.id || String(id).startsWith('post-')) {
      const manageMapped: BackendItem = {
        itemId: Number(id) || 1,
        userId: 1,
        title: inMemoryPostManageDetail.title,
        description: inMemoryPostManageDetail.description,
        category: inMemoryPostManageDetail.specs.facultyDept,
        courseCode: inMemoryPostManageDetail.courseCode,
        type: 'SALE',
        price: inMemoryPostManageDetail.price,
        originalPrice: inMemoryPostManageDetail.originalPrice,
        desiredExchange: null,
        itemCondition: inMemoryPostManageDetail.conditionPercent,
        conditionNote: 'GOOD_90',
        universityId: 2,
        campusId: 1,
        campusName: inMemoryPostManageDetail.handover.buildingName,
        status:
          inMemoryPostManageDetail.status === 'NEGOTIATING'
            ? 'RESERVED'
            : inMemoryPostManageDetail.status === 'PENDING_APPROVAL'
            ? 'PENDING'
            : inMemoryPostManageDetail.status,
        createdAt: new Date().toISOString(),
        images: inMemoryPostManageDetail.images.map((img, idx) => ({
          imageId: idx + 1,
          imageUrl: img.url,
          isThumbnail: idx === 0,
        })),
      };
      return createMockSuccessResponse(manageMapped);
    }

    return createMockSuccessResponse(inMemoryItems[0]);
  },

  updateItem: async (
    id: string | number,
    payload: Partial<ItemRequest> & {
      categoryId?: string;
      targetExchangeItem?: string;
      conditionPercent?: number;
      courseCode?: string;
      handoverStation?: string;
    }
  ): Promise<ApiResponse<BackendItem>> => {
    await delay(400);
    const targetIndex = inMemoryItems.findIndex((i) => String(i.itemId) === String(id));

    if (targetIndex !== -1) {
      const existing = inMemoryItems[targetIndex];
      const updated: BackendItem = {
        ...existing,
        title: payload.title ?? existing.title,
        description: payload.description ?? existing.description,
        category: payload.category ?? payload.categoryId ?? existing.category,
        courseCode: payload.courseCode ?? existing.courseCode,
        type: payload.type ?? existing.type,
        price: payload.price !== undefined ? payload.price : existing.price,
        desiredExchange:
          payload.desiredExchange !== undefined
            ? payload.desiredExchange
            : payload.targetExchangeItem ?? existing.desiredExchange,
        itemCondition:
          payload.itemCondition ?? payload.conditionPercent ?? existing.itemCondition,
        conditionNote: payload.conditionNote ?? existing.conditionNote,
        campusName: payload.handoverStation ?? existing.campusName,
        updatedAt: new Date().toISOString(),
      };
      inMemoryItems[targetIndex] = updated;
      return createMockSuccessResponse(updated, 'Cập nhật bài đăng thành công!');
    }

    if (String(id) === inMemoryPostManageDetail.id || String(id).startsWith('post-')) {
      inMemoryPostManageDetail = {
        ...inMemoryPostManageDetail,
        title: payload.title ?? inMemoryPostManageDetail.title,
        description: payload.description ?? inMemoryPostManageDetail.description,
        price: payload.price !== undefined && payload.price !== null ? payload.price : inMemoryPostManageDetail.price,
        courseCode: payload.courseCode ?? inMemoryPostManageDetail.courseCode,
        conditionPercent:
          payload.itemCondition ?? payload.conditionPercent ?? inMemoryPostManageDetail.conditionPercent,
        handover: {
          ...inMemoryPostManageDetail.handover,
          buildingName: payload.handoverStation ?? inMemoryPostManageDetail.handover.buildingName,
        },
      };
    }

    const fallbackUpdated: BackendItem = {
      ...inMemoryItems[0],
      itemId: Number(id) || inMemoryItems[0].itemId,
      title: payload.title ?? inMemoryPostManageDetail.title,
      description: payload.description ?? inMemoryPostManageDetail.description,
      type: payload.type ?? 'SALE',
      price: payload.price ?? inMemoryPostManageDetail.price,
      itemCondition: payload.itemCondition ?? inMemoryPostManageDetail.conditionPercent,
      updatedAt: new Date().toISOString(),
    };
    return createMockSuccessResponse(fallbackUpdated, 'Cập nhật bài đăng thành công!');
  },

  createItem: async (
    payload: Partial<ItemRequest> & { categoryId?: string; targetExchangeItem?: string; conditionPercent?: number }
  ): Promise<ApiResponse<BackendItem>> => {
    await delay(400);
    const newItem: BackendItem = {
      itemId: inMemoryItems.length + 1,
      userId: 1,
      title: payload.title || 'Mục đăng mới',
      description: payload.description || '',
      category: payload.category || payload.categoryId || 'IT',
      type: payload.type || 'EXCHANGE',
      price: payload.price,
      desiredExchange: payload.desiredExchange || payload.targetExchangeItem,
      itemCondition: payload.itemCondition || payload.conditionPercent || 90,
      conditionNote: payload.conditionNote,
      universityId: payload.universityId || 1,
      campusId: payload.campusId || 1,
      status: 'AVAILABLE',
      createdAt: new Date().toISOString(),
      images: [
        {
          imageId: 101,
          imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800',
          isThumbnail: true,
        },
      ],
    };
    inMemoryItems.unshift(newItem);
    return createMockSuccessResponse(newItem, 'Tạo tin đăng thành công!');
  },

  uploadImages: async (_id: string | number): Promise<ApiResponse<ItemImageDTO[]>> => {
    await delay(400);
    return createMockSuccessResponse([
      { imageId: 101, imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800', isThumbnail: true },
    ]);
  },

  deleteItem: async (id: string | number): Promise<ApiResponse<{ message: string }>> => {
    await delay(300);
    const target = inMemoryItems.find((i) => String(i.itemId) === String(id));
    if (target) {
      target.status = 'HIDDEN';
      target.updatedAt = new Date().toISOString();
    }
    return createMockSuccessResponse({ message: `Đã ẩn bài đăng #${id} thành công!` });
  },

  deleteItemImage: async (
    id: string | number,
    imageId: string | number
  ): Promise<ApiResponse<null>> => {
    await delay(250);
    const target = inMemoryItems.find((i) => String(i.itemId) === String(id));
    if (target && target.images) {
      target.images = target.images.filter((img) => String(img.imageId) !== String(imageId));
      if (target.images.length > 0 && !target.images.some((img) => img.isThumbnail)) {
        target.images[0].isThumbnail = true;
      }
      target.status = 'PENDING';
    }
    return createMockSuccessResponse(null, 'Đã xóa ảnh khỏi bài đăng!');
  },

  setThumbnailImage: async (
    id: string | number,
    imageId: string | number
  ): Promise<ApiResponse<null>> => {
    await delay(250);
    const target = inMemoryItems.find((i) => String(i.itemId) === String(id));
    if (target && target.images) {
      target.images = target.images.map((img) => ({
        ...img,
        isThumbnail: String(img.imageId) === String(imageId),
      }));
      target.status = 'PENDING';
    }
    return createMockSuccessResponse(null, 'Đã cập nhật ảnh bìa thành công!');
  },

  updateItemStatus: async (
    id: string | number,
    status: PostStatus
  ): Promise<ApiResponse<{ id: string; status: PostStatus }>> => {
    await delay(350);
    const target = inMemoryItems.find((i) => String(i.itemId) === String(id));
    if (target) {
      target.status =
        status === 'NEGOTIATING'
          ? 'RESERVED'
          : status === 'PENDING_APPROVAL'
          ? 'PENDING'
          : status;
      target.updatedAt = new Date().toISOString();
    }
    return mockPostService.updatePostStatus(id, status);
  },
};

export const inMemoryExchanges: ExchangeRequest[] = [...mockOffersData];

export const mockExchangeService = {
  createRequest: async (itemId: string | number, payload: ExchangeCreate): Promise<ApiResponse<ExchangeRequest>> => {
    await delay(350);
    const target = inMemoryItems.find((i) => String(i.itemId) === String(itemId));
    const offered = payload.offeredItemId
      ? inMemoryItems.find((i) => String(i.itemId) === String(payload.offeredItemId))
      : null;

    const newReq: ExchangeRequest = {
      requestId: Date.now(),
      senderId: 1,
      receiverId: target?.userId || 2,
      targetItemId: Number(itemId),
      offeredItemId: payload.offeredItemId,
      compensationAmount: payload.compensationAmount,
      meetingLocation: payload.meetingLocation || target?.campusName || 'KTX ĐHQG',
      meetingTime: payload.meetingTime,
      note: payload.note,
      status: 'PENDING',
      createdAt: new Date().toISOString(),
      targetItem: target
        ? {
            itemId: target.itemId,
            ownerId: target.userId,
            title: target.title,
            tradeType: target.type,
            status: target.status,
            price: target.price,
            conditionPercent: target.itemCondition,
            courseCode: target.courseCode,
            thumbnailUrl: target.images?.[0]?.imageUrl,
          }
        : undefined,
      offeredItem: offered
        ? {
            itemId: offered.itemId,
            ownerId: offered.userId,
            title: offered.title,
            tradeType: offered.type,
            status: offered.status,
            price: offered.price,
            conditionPercent: offered.itemCondition,
          }
        : null,
      sender: {
        userId: 1,
        fullName: 'Nguyễn Huy Bình',
        schoolShort: 'UIT',
        trustScore: 4.9,
      },
      receiver: {
        userId: target?.userId || 2,
        fullName: target?.author?.fullName || 'Sinh viên UniPass',
        schoolShort: target?.author?.universityShort || 'ĐHQG',
        trustScore: target?.author?.trustScore ?? 5.0,
      },
    };
    inMemoryExchanges.unshift(newReq);
    return createMockSuccessResponse(newReq, 'Gửi đề xuất trao đổi thành công!');
  },

  getMyExchanges: async (params?: { direction?: string; status?: string; page?: number; size?: number }): Promise<PaginatedResponse<ExchangeRequest>> => {
    await delay(300);
    const currentUserId = 1;
    let filtered = [...inMemoryExchanges];

    if (params?.direction === 'SENT') {
      filtered = filtered.filter((r) => r.senderId === currentUserId);
    } else if (params?.direction === 'RECEIVED') {
      filtered = filtered.filter((r) => r.receiverId === currentUserId);
    }

    if (params?.status && params.status !== 'ALL') {
      if (params.status === 'ACTIVE') {
        filtered = filtered.filter((r) =>
          ['ACCEPTED', 'SENDER_CONFIRMED', 'RECEIVER_CONFIRMED'].includes(r.status)
        );
      } else {
        filtered = filtered.filter((r) => r.status === params.status);
      }
    }

    return createMockPaginatedResponse(filtered, params?.page || 0, params?.size || 20);
  },

  decideRequest: async (requestId: string | number, accept: boolean): Promise<ApiResponse<ExchangeRequest>> => {
    await delay(300);
    const req = inMemoryExchanges.find((r) => String(r.requestId) === String(requestId));
    if (req) {
      req.status = accept ? 'ACCEPTED' : 'REJECTED';
      req.updatedAt = new Date().toISOString();
    }
    return createMockSuccessResponse(
      req || inMemoryExchanges[0],
      accept ? 'Đã chấp nhận đề xuất!' : 'Đã từ chối đề xuất.'
    );
  },

  cancelRequest: async (requestId: string | number): Promise<ApiResponse<ExchangeRequest>> => {
    await delay(300);
    const req = inMemoryExchanges.find((r) => String(r.requestId) === String(requestId));
    if (req) {
      req.status = 'CANCELLED';
      req.updatedAt = new Date().toISOString();
    }
    return createMockSuccessResponse(
      req || inMemoryExchanges[0],
      'Đã hủy yêu cầu thành công.'
    );
  },

  confirmHandover: async (requestId: string | number): Promise<ApiResponse<ExchangeRequest>> => {
    await delay(350);
    const req = inMemoryExchanges.find((r) => String(r.requestId) === String(requestId));
    if (req) {
      req.status = 'COMPLETED';
      req.completedAt = new Date().toISOString();
      req.updatedAt = new Date().toISOString();
    }
    return createMockSuccessResponse(
      req || inMemoryExchanges[0],
      'Xác nhận hoàn tất giao nhận đồ thành công!'
    );
  },

  getExchangeDetail: async (requestId: string | number): Promise<ApiResponse<ExchangeRequest>> => {
    await delay(220);
    const req = inMemoryExchanges.find((r) => String(r.requestId) === String(requestId));
    return createMockSuccessResponse(
      req || inMemoryExchanges[0],
      'Lấy chi tiết đề xuất trao đổi thành công!'
    );
  },

  submitReview: async (
    requestId: string | number,
    payload: { rating?: number; score?: number; comment?: string | null }
  ): Promise<ApiResponse<ExchangeRequest>> => {
    await delay(300);
    const finalRating = payload.rating ?? payload.score ?? 5;
    const req = inMemoryExchanges.find((r) => String(r.requestId) === String(requestId));
    if (req) {
      req.reviewScore = finalRating;
      req.reviewComment = payload.comment || '';
      req.updatedAt = new Date().toISOString();
    }
    return createMockSuccessResponse(
      req || inMemoryExchanges[0],
      'Cảm ơn bạn đã gửi đánh giá uy tín!'
    );
  },
};

export const mockProfileService = {
  getProfile: async (): Promise<ApiResponse<UserProfileDTO>> => {
    await delay(250);
    const token = tokenStorage.getAccessToken() || '';
    if (token.startsWith('mock-jwt-token-admin-')) {
      return createMockSuccessResponse<UserProfileDTO>({
        userId: 999,
        email: ADMIN_DEMO_CREDENTIALS.email,
        fullName: 'BQT Ký Tú',
        studentCode: 'ADMIN-01',
        universityId: 1,
        campusId: 1,
        phone: '0909 000 111',
        avatar: null,
        trustScore: 5.0,
        reviewCount: 0,
        role: 'ADMIN',
        status: 'ACTIVE',
      });
    }

    return createMockSuccessResponse<UserProfileDTO>({
      userId: 1,
      email: 'an@example.com',
      fullName: 'Lý Thế An',
      studentCode: '21520123',
      universityId: 1,
      campusId: 1,
      phone: '0901 234 567',
      avatar: null,
      trustScore: 4.9,
      reviewCount: 18,
      role: 'MEMBER',
      status: 'ACTIVE',
    });
  },

  updateProfile: async (payload: UpdateProfileRequest): Promise<ApiResponse<UserProfileDTO>> => {
    await delay(350);
    return createMockSuccessResponse<UserProfileDTO>({
      userId: 1,
      email: 'an@example.com',
      fullName: payload.fullName || 'Lý Thế An',
      studentCode: '21520123',
      universityId: 1,
      campusId: payload.campusId || 1,
      phone: payload.phone || '0901 234 567',
      avatar: payload.avatar || null,
      trustScore: 4.9,
      reviewCount: 18,
      role: 'MEMBER',
      status: 'ACTIVE',
    }, 'Cập nhật thông tin thành công!');
  },

  changePassword: async (_payload: ChangePasswordRequest): Promise<ApiResponse<ApiMessageResponse>> => {
    await delay(400);
    return createMockSuccessResponse<ApiMessageResponse>({
      message: 'Đổi mật khẩu thành công!',
    });
  },

  getReputation: async (): Promise<ApiResponse<UserReputationDTO>> => {
    await delay(200);
    return createMockSuccessResponse<UserReputationDTO>({
      trustScore: 4.9,
      completedCount: 16,
      cancelledCount: 1,
      ratingCount: 18, reviewCount: 18,
    });
  },

  getMyItems: async (params?: { status?: string; page?: number; size?: number }): Promise<PaginatedResponse<BackendItem>> => {
    await delay(300);
    const myItems = inMemoryItems.filter((i) => i.userId === 1);
    return createMockPaginatedResponse(myItems, params?.page || 0, params?.size || 10);
  },
};

let inMemoryAdminPendingPosts: AdminPendingPost[] = MOCK_ADMIN_PENDING_POSTS.map((post) => ({
  ...post,
  images: [...post.images],
  tags: [...post.tags],
  author: { ...post.author },
  safeScan: { ...post.safeScan },
}));

let inMemoryAdminReports: AdminViolationReport[] = MOCK_ADMIN_REPORTS.map((report) => ({
  ...report,
  evidences: [...report.evidences],
  chatExcerpts: [...report.chatExcerpts],
  systemLogs: [...report.systemLogs],
  target: { ...report.target },
  reporter: { ...report.reporter },
  resolution: report.resolution ? { ...report.resolution } : undefined,
}));

let inMemoryAdminUsers: AdminUserItem[] = MOCK_ADMIN_USERS.map((user) => ({
  ...user,
  posts: [...user.posts],
  reviews: [...user.reviews],
  violations: [...user.violations],
}));

let inMemoryAdminSubjects: AdminSubjectItem[] = MOCK_ADMIN_SUBJECTS.map((subj) => ({
  ...subj,
}));

let inMemoryAdminCategories: AdminCategoryGroupItem[] = MOCK_ADMIN_CATEGORY_GROUPS.map(
  (cat) => ({ ...cat })
);

let inMemoryAdminSuggestions: AdminStudentCatalogSuggestion[] =
  MOCK_ADMIN_CATALOG_SUGGESTIONS.map((sug) => ({ ...sug }));

let inMemoryAdminLogs: AdminAuditLogItem[] = MOCK_ADMIN_AUDIT_LOGS.map((log) => ({
  ...log,
  changes: [...log.changes],
}));

const appendAuditLog = (
  entry: Omit<
    AdminAuditLogItem,
    'id' | 'code' | 'ipAddress' | 'userAgentLabel' | 'timestampLabel' | 'relativeTimeLabel'
  >
) => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const seq = 9422 + inMemoryAdminLogs.length - MOCK_ADMIN_AUDIT_LOGS.length;

  inMemoryAdminLogs = [
    {
      ...entry,
      id: `log-${Date.now()}`,
      code: `LOG-${seq}`,
      ipAddress: '172.16.42.18',
      userAgentLabel: 'Chrome 131 • Windows 11 (BQT Session)',
      timestampLabel: `29/11/2026 ${hh}:${mm}:${ss}`,
      relativeTimeLabel: 'Vừa xong',
    },
    ...inMemoryAdminLogs,
  ];
};

const SANCTION_LABEL_MAP: Record<AdminReportSanctionAction, string> = {
  HIDE_POST: 'Đã gỡ / khóa bài đăng vi phạm',
  WARN_AND_DEDUCT: 'Đã cảnh cáo & trừ 1.0★ tín nhiệm',
  TEMP_SUSPEND_7D: 'Đã tạm khóa tài khoản 7 ngày',
  BAN_ACCOUNT: 'Đã khóa tài khoản vĩnh viễn',
  DISMISS: 'Đã bác bỏ / bỏ qua báo cáo',
};

export const mockAdminService = {
  getDashboardStats: async (
    params?: Partial<AdminDashboardFilter>
  ): Promise<ApiResponse<AdminDashboardStats>> => {
    await delay(250);
    const baseStats = buildMockAdminStats(params);
    const campus = params?.campus || 'ALL';
    const pendingCount = inMemoryAdminPendingPosts.filter(
      (post) => post.status === 'PENDING' && (campus === 'ALL' || post.campusScope === campus)
    ).length;
    const pendingReportsCount = inMemoryAdminReports.filter(
      (report) => report.status === 'PENDING' && (campus === 'ALL' || report.campusScope === campus)
    ).length;

    return createMockSuccessResponse(
      {
        ...baseStats,
        pendingPostsCount: pendingCount,
        pendingReportsCount,
        kpis: {
          ...baseStats.kpis,
          pendingReportsCount,
        },
      },
      'Lấy số liệu thống kê quản trị thành công!'
    );
  },

  getPendingItems: async (
    params?: Partial<AdminPendingPostFilter>
  ): Promise<ApiResponse<AdminPendingPostsResponseData>> => {
    await delay(280);
    const search = (params?.search || '').trim().toLowerCase();
    const category = params?.category || 'ALL';
    const tradeType = params?.tradeType || 'ALL';
    const sort = params?.sort || 'NEWEST';
    const campus = params?.campus || 'ALL';
    const conditionMin = params?.conditionMin;
    const onlySafeScanValid = params?.onlySafeScanValid;
    const page = Math.max(0, Number(params?.page ?? 0));
    const size = Math.max(1, Number(params?.size ?? 4));

    const pendingBase = inMemoryAdminPendingPosts.filter((item) => {
      if (item.status !== 'PENDING') return false;
      if (campus !== 'ALL' && item.campusScope !== campus) return false;
      return true;
    });

    const filteredBySearchAndDropdown = pendingBase.filter((item) => {
      if (tradeType !== 'ALL' && item.tradeType !== tradeType) return false;
      if (typeof conditionMin === 'number' && item.conditionPercent < conditionMin) return false;
      if (onlySafeScanValid && !item.safeScan.isValid) return false;

      if (search) {
        const haystack = [
          item.title,
          item.code,
          item.courseCode,
          item.facultyName,
          item.author.fullName,
          item.author.studentCode,
          item.campusLabel,
          ...item.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }

      return true;
    });

    const categoryCounts: AdminPendingCategoryCounts = {
      ALL: filteredBySearchAndDropdown.length,
      TEXTBOOK: filteredBySearchAndDropdown.filter((i) => i.category === 'TEXTBOOK').length,
      SUPPLIES: filteredBySearchAndDropdown.filter((i) => i.category === 'SUPPLIES').length,
      ELECTRONICS: filteredBySearchAndDropdown.filter((i) => i.category === 'ELECTRONICS').length,
    };

    const byCategory =
      category === 'ALL'
        ? filteredBySearchAndDropdown
        : filteredBySearchAndDropdown.filter((i) => i.category === category);

    const sorted = [...byCategory].sort((a, b) => {
      if (sort === 'OLDEST') {
        return b.submittedMinutesAgo - a.submittedMinutesAgo;
      }
      if (sort === 'HIGHEST_TRUST') {
        return b.author.trustScore - a.author.trustScore;
      }
      return a.submittedMinutesAgo - b.submittedMinutesAgo;
    });

    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / size));
    const safePage = Math.min(page, totalPages - 1);
    const pagedItems = sorted.slice(safePage * size, (safePage + 1) * size);
    const totalPendingGlobal = inMemoryAdminPendingPosts.filter(
      (i) => i.status === 'PENDING'
    ).length;

    return createMockSuccessResponse<AdminPendingPostsResponseData>(
      {
        items: pagedItems,
        total,
        totalPendingGlobal,
        page: safePage,
        size,
        totalPages,
        categoryCounts,
      },
      'Lấy danh sách bài đăng chờ kiểm duyệt thành công!'
    );
  },

  moderateItem: async (
    id: string,
    payload: AdminModerationPayload
  ): Promise<ApiResponse<AdminPendingPost>> => {
    await delay(300);
    const idx = inMemoryAdminPendingPosts.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new Error('Không tìm thấy bài đăng cần kiểm duyệt');
    }

    const updated: AdminPendingPost = {
      ...inMemoryAdminPendingPosts[idx],
      status: payload.decision === 'approve' ? 'APPROVED' : 'REJECTED',
      rejectionReasons: payload.reasons,
      adminNote: payload.note,
    };
    inMemoryAdminPendingPosts[idx] = updated;

    appendAuditLog({
      category: 'MODERATION',
      severity: payload.decision === 'approve' ? 'INFO' : 'WARNING',
      actionCode: payload.decision === 'approve' ? 'POST_APPROVED' : 'POST_REJECTED',
      actionLabel:
        payload.decision === 'approve'
          ? `Duyệt bài đăng #${updated.code}`
          : `Từ chối duyệt #${updated.code}`,
      summary:
        payload.decision === 'approve'
          ? `Kiểm duyệt & phát hành "${updated.title}" lên sàn trao đổi.`
          : `Từ chối "${updated.title}" (${(payload.reasons || []).join(', ') || 'Không đạt chuẩn'}).`,
      targetLabel: updated.title,
      targetCode: `#${updated.code}`,
      actorName: 'BQT Ký Tú',
      actorRole: 'Super Admin',
      isAutomated: false,
      campusScope: updated.campusScope,
      campusLabel: updated.campusLabel,
      changes: [
        { field: 'Trạng thái bài đăng', before: 'PENDING', after: updated.status },
      ],
    });

    return createMockSuccessResponse(
      updated,
      payload.decision === 'approve'
        ? `Đã duyệt bài đăng #${updated.code} lên bảng tin!`
        : `Đã từ chối duyệt bài đăng #${updated.code}.`
    );
  },

  batchModerateItems: async (
    payload: AdminBatchModerationPayload
  ): Promise<ApiResponse<{ updatedCount: number; ids: string[] }>> => {
    await delay(350);
    const idSet = new Set(payload.ids || []);
    let updatedCount = 0;

    inMemoryAdminPendingPosts = inMemoryAdminPendingPosts.map((item) => {
      if (!idSet.has(item.id) || item.status !== 'PENDING') {
        return item;
      }
      updatedCount += 1;
      return {
        ...item,
        status: payload.decision === 'approve' ? 'APPROVED' : 'REJECTED',
        rejectionReasons: payload.reasons,
        adminNote: payload.note,
      };
    });

    return createMockSuccessResponse(
      { updatedCount, ids: payload.ids || [] },
      payload.decision === 'approve'
        ? `Đã duyệt hàng loạt ${updatedCount} bài đăng thành công!`
        : `Đã từ chối ${updatedCount} bài đăng.`
    );
  },

  getViolationReports: async (
    params?: Partial<AdminReportFilter>
  ): Promise<ApiResponse<AdminReportListResponseData>> => {
    await delay(260);
    const status = params?.status || 'PENDING';
    const search = (params?.search || '').trim().toLowerCase();
    const reasonCode = params?.reasonCode || 'ALL';
    const campus = params?.campus || 'ALL';
    const page = Math.max(0, Number(params?.page ?? 0));
    const size = Math.max(1, Number(params?.size ?? 5));

    const scoped = inMemoryAdminReports.filter((report) => {
      if (campus !== 'ALL' && report.campusScope !== campus) return false;
      if (reasonCode !== 'ALL' && report.reasonCode !== reasonCode) return false;

      if (search) {
        const haystack = [
          report.code,
          report.reasonTitle,
          report.summary,
          report.target.title,
          report.target.accountHandle,
          report.target.studentInfo,
          report.reporter.name,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }

      return true;
    });

    const statusCounts: AdminReportStatusCounts = {
      PENDING: scoped.filter((r) => r.status === 'PENDING').length,
      RESOLVED:
        scoped.filter((r) => r.status === 'RESOLVED').length +
        (campus === 'ALL' && !search && reasonCode === 'ALL' ? RESOLVED_REPORT_HISTORY_OFFSET : 0),
      DISMISSED:
        scoped.filter((r) => r.status === 'DISMISSED').length +
        (campus === 'ALL' && !search && reasonCode === 'ALL' ? DISMISSED_REPORT_HISTORY_OFFSET : 0),
    };

    const filteredByTab = scoped.filter((r) => r.status === status);
    const total = filteredByTab.length;
    const totalPages = Math.max(1, Math.ceil(total / size));
    const safePage = Math.min(page, totalPages - 1);
    const pagedItems = filteredByTab.slice(safePage * size, (safePage + 1) * size);

    return createMockSuccessResponse<AdminReportListResponseData>(
      {
        items: pagedItems,
        total,
        page: safePage,
        size,
        totalPages,
        avgResponseMinutes: 14,
        statusCounts,
      },
      'Lấy danh sách báo cáo vi phạm thành công!'
    );
  },

  handleViolationReport: async (
    id: string,
    payload: AdminReportActionPayload
  ): Promise<ApiResponse<AdminViolationReport>> => {
    await delay(300);
    const idx = inMemoryAdminReports.findIndex((item) => item.id === id);
    if (idx === -1) {
      throw new Error('Không tìm thấy báo cáo vi phạm');
    }

    const current = inMemoryAdminReports[idx];
    const nextStatus = payload.action === 'DISMISS' ? 'DISMISSED' : 'RESOLVED';
    const actionLabel = SANCTION_LABEL_MAP[payload.action];

    const updated: AdminViolationReport = {
      ...current,
      status: nextStatus,
      primaryActionLabel: actionLabel,
      resolution: {
        action: payload.action,
        actionLabel,
        note:
          payload.note?.trim() ||
          (payload.action === 'DISMISS'
            ? 'Không đủ căn cứ xác định vi phạm theo quy chế UniPass.'
            : 'Đã áp dụng biện pháp xử lý theo quy chuẩn an toàn KTX.'),
        handledAtLabel: 'Vừa xong',
        handledBy: 'BQT Ký Tú',
      },
    };

    inMemoryAdminReports = inMemoryAdminReports.map((item, i) => (i === idx ? updated : item));

    return createMockSuccessResponse(
      updated,
      payload.action === 'DISMISS'
        ? `Đã bỏ qua báo cáo #${updated.code}.`
        : `${actionLabel} cho báo cáo #${updated.code}!`
    );
  },

  getAdminUsers: async (
    params?: Partial<AdminUserFilter>
  ): Promise<ApiResponse<AdminUserListResponseData>> => {
    await delay(250);
    const status = params?.status || 'ALL';
    const search = (params?.search || '').trim().toLowerCase();
    const campus = params?.campus || 'ALL';
    const faculty = params?.faculty || 'ALL';
    const page = Math.max(0, Number(params?.page ?? 0));
    const size = Math.max(1, Number(params?.size ?? 5));

    const hasNarrowFilter = Boolean(search) || campus !== 'ALL' || faculty !== 'ALL';

    const matchingScope = inMemoryAdminUsers.filter((user) => {
      if (campus !== 'ALL' && user.campusScope !== campus) return false;
      if (faculty !== 'ALL' && user.facultyCode !== faculty) return false;

      if (search) {
        const haystack = [
          user.fullName,
          user.studentCode || '',
          user.email,
          user.dormLocation,
          user.facultyLabel,
          user.facultyFullName,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(search)) return false;
      }

      return true;
    });

    const rawVerified = matchingScope.filter((u) => u.status === 'VERIFIED').length;
    const rawUnverified = matchingScope.filter((u) => u.status === 'UNVERIFIED').length;
    const rawSuspended = matchingScope.filter((u) => u.status === 'SUSPENDED').length;

    const statusCounts: AdminUserStatusCounts = hasNarrowFilter
      ? {
          ALL: matchingScope.length,
          VERIFIED: rawVerified,
          UNVERIFIED: rawUnverified,
          SUSPENDED: rawSuspended,
        }
      : {
          VERIFIED: rawVerified + USER_COUNTS_BASELINE_OFFSETS.VERIFIED,
          UNVERIFIED: rawUnverified + USER_COUNTS_BASELINE_OFFSETS.UNVERIFIED,
          SUSPENDED: rawSuspended + USER_COUNTS_BASELINE_OFFSETS.SUSPENDED,
          ALL:
            matchingScope.length +
            USER_COUNTS_BASELINE_OFFSETS.VERIFIED +
            USER_COUNTS_BASELINE_OFFSETS.UNVERIFIED +
            USER_COUNTS_BASELINE_OFFSETS.SUSPENDED,
        };

    const filteredByTab =
      status === 'ALL'
        ? matchingScope
        : matchingScope.filter((user) => user.status === status);

    const total = filteredByTab.length;
    const totalPages = Math.max(1, Math.ceil(total / size));
    const safePage = Math.min(page, totalPages - 1);
    const pagedItems = filteredByTab.slice(safePage * size, (safePage + 1) * size);

    return createMockSuccessResponse<AdminUserListResponseData>(
      {
        items: pagedItems,
        total,
        page: safePage,
        size,
        totalPages,
        statusCounts,
      },
      'Lấy danh sách sinh viên thành công!'
    );
  },

  getAdminUserDetail: async (id: string): Promise<ApiResponse<AdminUserItem>> => {
    await delay(200);
    const found = inMemoryAdminUsers.find((u) => u.id === id);
    if (!found) {
      throw new Error('Không tìm thấy hồ sơ người dùng sinh viên');
    }
    return createMockSuccessResponse(found, 'Lấy chi tiết hồ sơ sinh viên thành công!');
  },

  handleAdminUserAction: async (
    id: string,
    payload: AdminUserActionPayload
  ): Promise<ApiResponse<AdminUserItem>> => {
    await delay(280);
    const idx = inMemoryAdminUsers.findIndex((u) => u.id === id);
    if (idx === -1) {
      throw new Error('Không tìm thấy hồ sơ người dùng sinh viên');
    }

    const current = inMemoryAdminUsers[idx];
    let updated: AdminUserItem = { ...current };
    let message = 'Cập nhật tài khoản thành công!';

    if (payload.action === 'SUSPEND') {
      updated = {
        ...current,
        status: 'SUSPENDED',
        violationReportsCount: current.violationReportsCount + 1,
        violations: [
          {
            id: `vio-${Date.now()}`,
            reportCode: '#BQT-MOD',
            reasonTitle: payload.reason || 'BQT tạm khóa tài khoản để kiểm tra an toàn giao dịch',
            severity: 'CRITICAL',
            outcomeLabel: 'Đã tạm khóa tài khoản',
            createdAtLabel: 'Vừa xong',
          },
          ...current.violations,
        ],
      };
      message = `Đã tạm khóa tài khoản ${current.fullName}.`;
    } else if (payload.action === 'UNSUSPEND') {
      updated = {
        ...current,
        status: current.studentCode ? 'VERIFIED' : 'UNVERIFIED',
      };
      message = `Đã mở khóa tài khoản ${current.fullName}.`;
    } else if (payload.action === 'VERIFY_MANUAL') {
      updated = {
        ...current,
        status: 'VERIFIED',
      };
      message = `Đã xác minh sinh viên thủ công cho ${current.fullName}.`;
    } else if (payload.action === 'WARN') {
      updated = {
        ...current,
        trustScore:
          current.trustScore !== null
            ? Math.max(1.0, Number((current.trustScore - 0.3).toFixed(1)))
            : 4.5,
        violationReportsCount: current.violationReportsCount + 1,
        violations: [
          {
            id: `warn-${Date.now()}`,
            reportCode: '#WARN-BQT',
            reasonTitle: payload.reason || 'Nhắc nhở tuân thủ quy chế trao đổi & hẹn sảnh KTX',
            severity: 'WARNING',
            outcomeLabel: 'Đã gửi cảnh cáo (-0.3★)',
            createdAtLabel: 'Vừa xong',
          },
          ...current.violations,
        ],
      };
      message = `Đã gửi cảnh cáo đến ${current.fullName}.`;
    }

    inMemoryAdminUsers = inMemoryAdminUsers.map((u, i) => (i === idx ? updated : u));
    appendAuditLog({
      category: 'USER',
      severity: payload.action === 'SUSPEND' ? 'CRITICAL' : payload.action === 'WARN' ? 'WARNING' : 'INFO',
      actionCode: `USER_${payload.action}`,
      actionLabel: message,
      summary: `Cập nhật trạng thái hồ sơ sinh viên ${current.fullName} (${current.studentCode || current.email}).`,
      targetLabel: current.fullName,
      targetCode: current.studentCode || current.email,
      actorName: 'BQT Ký Tú',
      actorRole: 'Super Admin',
      isAutomated: false,
      campusScope: current.campusScope,
      campusLabel: current.dormLocation,
      changes: [
        { field: 'Trạng thái tài khoản', before: current.status, after: updated.status },
      ],
    });
    return createMockSuccessResponse(updated, message);
  },

  updateAdminUserNote: async (
    id: string,
    payload: AdminUserNotePayload
  ): Promise<ApiResponse<AdminUserItem>> => {
    await delay(240);
    const idx = inMemoryAdminUsers.findIndex((u) => u.id === id);
    if (idx === -1) {
      throw new Error('Không tìm thấy hồ sơ người dùng sinh viên');
    }

    const updated: AdminUserItem = {
      ...inMemoryAdminUsers[idx],
      adminNote: payload.note,
    };
    inMemoryAdminUsers = inMemoryAdminUsers.map((u, i) => (i === idx ? updated : u));

    return createMockSuccessResponse(updated, 'Đã lưu ghi chú nội bộ BQT!');
  },

  getCatalogOverview: async (
    params?: Partial<AdminCatalogFilter>
  ): Promise<ApiResponse<AdminCatalogOverviewResponse>> => {
    await delay(240);
    const search = (params?.search || '').trim().toLowerCase();
    const department = params?.department || 'ALL';
    const status = params?.status || 'ALL';
    const page = Math.max(0, Number(params?.page ?? 0));
    const size = Math.max(1, Number(params?.size ?? 5));

    const filteredSubjects = inMemoryAdminSubjects.filter((subj) => {
      if (department !== 'ALL' && subj.departmentName !== department) return false;
      if (status !== 'ALL' && subj.status !== status) return false;
      if (search) {
        const hay = `${subj.code} ${subj.name} ${subj.syllabusSummary} ${subj.departmentName}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const filteredCategories = inMemoryAdminCategories.filter((cat) => {
      if (status !== 'ALL' && cat.status !== status) return false;
      if (search) {
        const hay = `${cat.name} ${cat.description} ${cat.parentName || ''}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const filteredSuggestions = inMemoryAdminSuggestions.filter((sug) => {
      if (department !== 'ALL' && sug.departmentOrParent !== department) return false;
      if (search) {
        const hay = `${sug.proposedCode || ''} ${sug.proposedName} ${sug.reason} ${sug.studentName}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const totalFilteredSubjects = filteredSubjects.length;
    const totalPages = Math.max(1, Math.ceil(totalFilteredSubjects / size));
    const safePage = Math.min(page, totalPages - 1);
    const pagedSubjects = filteredSubjects.slice(safePage * size, (safePage + 1) * size);

    const hasFilter = Boolean(search) || department !== 'ALL' || status !== 'ALL';
    const pendingRaw = inMemoryAdminSuggestions.filter((s) => s.status === 'PENDING').length;

    return createMockSuccessResponse<AdminCatalogOverviewResponse>(
      {
        counts: {
          subjectsTotal: hasFilter
            ? totalFilteredSubjects
            : inMemoryAdminSubjects.length + SUBJECTS_BASELINE_OFFSET,
          categoriesTotal: inMemoryAdminCategories.length,
          pendingSuggestionsCount: pendingRaw + SUGGESTIONS_BASELINE_OFFSET,
        },
        subjects: {
          items: pagedSubjects,
          total: totalFilteredSubjects,
          page: safePage,
          size,
          totalPages,
        },
        categories: {
          items: filteredCategories,
          total: filteredCategories.length,
        },
        suggestions: {
          items: filteredSuggestions,
          total: filteredSuggestions.length,
        },
      },
      'Lấy dữ liệu danh mục & mã học phần thành công!'
    );
  },

  createSubject: async (
    payload: AdminSubjectFormPayload
  ): Promise<ApiResponse<AdminSubjectItem>> => {
    await delay(260);
    const newItem: AdminSubjectItem = {
      id: `subj-${Date.now()}`,
      code: payload.code.trim().toUpperCase(),
      name: payload.name.trim(),
      syllabusSummary: payload.syllabusSummary.trim(),
      departmentCode: payload.departmentCode,
      departmentName: payload.departmentName,
      universityName: 'Trường Đại học Công nghệ Thông tin – ĐHQG-HCM',
      universityShortCode: 'UIT - VNUHCM',
      activePostsCount: 0,
      status: payload.status,
    };
    inMemoryAdminSubjects = [newItem, ...inMemoryAdminSubjects];
    return createMockSuccessResponse(newItem, `Đã thêm mã học phần ${newItem.code} thành công!`);
  },

  updateSubject: async (
    id: string,
    payload: Partial<AdminSubjectFormPayload>
  ): Promise<ApiResponse<AdminSubjectItem>> => {
    await delay(260);
    const idx = inMemoryAdminSubjects.findIndex((s) => s.id === id);
    if (idx === -1) {
      throw new Error('Không tìm thấy mã học phần');
    }
    const current = inMemoryAdminSubjects[idx];
    const updated: AdminSubjectItem = {
      ...current,
      ...payload,
      code: payload.code ? payload.code.trim().toUpperCase() : current.code,
      name: payload.name ? payload.name.trim() : current.name,
      syllabusSummary:
        payload.syllabusSummary !== undefined
          ? payload.syllabusSummary.trim()
          : current.syllabusSummary,
    };
    inMemoryAdminSubjects = inMemoryAdminSubjects.map((s, i) => (i === idx ? updated : s));
    return createMockSuccessResponse(updated, `Đã cập nhật mã học phần ${updated.code}!`);
  },

  createCategoryGroup: async (
    payload: AdminCategoryFormPayload
  ): Promise<ApiResponse<AdminCategoryGroupItem>> => {
    await delay(260);
    const parent = payload.parentId
      ? inMemoryAdminCategories.find((c) => c.id === payload.parentId)
      : undefined;

    const newCat: AdminCategoryGroupItem = {
      id: `cat-${Date.now()}`,
      name: payload.name.trim(),
      level: parent ? 2 : 1,
      parentId: parent ? parent.id : null,
      parentName: parent?.name,
      iconKey: payload.iconKey,
      customSvgName: payload.customSvgName,
      description: payload.description.trim(),
      requireCourseCode: payload.requireCourseCode,
      postsCount: 0,
      status: payload.status,
    };
    inMemoryAdminCategories = [newCat, ...inMemoryAdminCategories];
    return createMockSuccessResponse(newCat, `Đã tạo danh mục "${newCat.name}" thành công!`);
  },

  updateCategoryGroup: async (
    id: string,
    payload: Partial<AdminCategoryFormPayload>
  ): Promise<ApiResponse<AdminCategoryGroupItem>> => {
    await delay(260);
    const idx = inMemoryAdminCategories.findIndex((c) => c.id === id);
    if (idx === -1) {
      throw new Error('Không tìm thấy danh mục');
    }
    const current = inMemoryAdminCategories[idx];
    const nextParentId =
      payload.parentId !== undefined ? payload.parentId : current.parentId;
    const parent = nextParentId
      ? inMemoryAdminCategories.find((c) => c.id === nextParentId)
      : undefined;

    const updated: AdminCategoryGroupItem = {
      ...current,
      ...payload,
      level: parent ? 2 : 1,
      parentId: parent ? parent.id : null,
      parentName: parent?.name,
    };
    inMemoryAdminCategories = inMemoryAdminCategories.map((c, i) => (i === idx ? updated : c));
    return createMockSuccessResponse(updated, `Đã cập nhật danh mục "${updated.name}"!`);
  },

  decideCatalogSuggestion: async (
    id: string,
    payload: AdminSuggestionDecisionPayload
  ): Promise<ApiResponse<AdminStudentCatalogSuggestion>> => {
    await delay(260);
    const idx = inMemoryAdminSuggestions.findIndex((s) => s.id === id);
    if (idx === -1) {
      throw new Error('Không tìm thấy đề xuất từ sinh viên');
    }
    const current = inMemoryAdminSuggestions[idx];
    const updated: AdminStudentCatalogSuggestion = {
      ...current,
      status: payload.decision,
      adminNote: payload.note,
    };
    inMemoryAdminSuggestions = inMemoryAdminSuggestions.map((s, i) => (i === idx ? updated : s));

    if (payload.decision === 'APPROVED' && payload.note !== '__PREFILLED_SKIP_AUTO__') {
      if (current.kind === 'SUBJECT') {
        const alreadyExists = inMemoryAdminSubjects.some(
          (s) => s.code.toUpperCase() === (current.proposedCode || '').toUpperCase()
        );
        if (!alreadyExists) {
          inMemoryAdminSubjects = [
            {
              id: `subj-${Date.now()}`,
              code: (current.proposedCode || 'NEW01').toUpperCase(),
              name: current.proposedName,
              syllabusSummary: current.reason,
              departmentCode: 'KTPM',
              departmentName: current.departmentOrParent,
              universityName: 'Trường Đại học Công nghệ Thông tin – ĐHQG-HCM',
              universityShortCode: 'UIT - VNUHCM',
              activePostsCount: 0,
              status: 'ACTIVE',
            },
            ...inMemoryAdminSubjects,
          ];
        }
      } else {
        inMemoryAdminCategories = [
          {
            id: `cat-${Date.now()}`,
            name: current.proposedName,
            level: 1,
            parentId: null,
            iconKey: 'DORM',
            description: current.reason,
            requireCourseCode: false,
            postsCount: 0,
            status: 'ACTIVE',
          },
          ...inMemoryAdminCategories,
        ];
      }
    }

    return createMockSuccessResponse(
      updated,
      payload.decision === 'APPROVED'
        ? `Đã duyệt & thêm đề xuất "${current.proposedName}" vào hệ thống!`
        : `Đã từ chối đề xuất "${current.proposedName}".`
    );
  },

  getAuditLogs: async (
    params?: Partial<AdminAuditFilter>
  ): Promise<ApiResponse<AdminAuditListResponseData>> => {
    await delay(230);
    const category = params?.category || 'ALL';
    const severity = params?.severity || 'ALL';
    const search = (params?.search || '').trim().toLowerCase();
    const campus = params?.campus || 'ALL';
    const page = Math.max(0, Number(params?.page ?? 0));
    const size = Math.max(1, Number(params?.size ?? 6));

    const scoped = inMemoryAdminLogs.filter((log) => {
      if (campus !== 'ALL' && log.campusScope !== campus) return false;
      if (severity !== 'ALL' && log.severity !== severity) return false;

      if (search) {
        const hay = [
          log.code,
          log.actionCode,
          log.actionLabel,
          log.summary,
          log.targetLabel,
          log.targetCode || '',
          log.actorName,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    const categoryCounts: AdminAuditCategoryCounts = {
      ALL: scoped.length,
      MODERATION: scoped.filter((l) => l.category === 'MODERATION').length,
      REPORT: scoped.filter((l) => l.category === 'REPORT').length,
      USER: scoped.filter((l) => l.category === 'USER').length,
      CATALOG: scoped.filter((l) => l.category === 'CATALOG').length,
      SYSTEM: scoped.filter((l) => l.category === 'SYSTEM').length,
    };

    const byTab =
      category === 'ALL' ? scoped : scoped.filter((l) => l.category === category);

    const total = byTab.length;
    const totalPages = Math.max(1, Math.ceil(total / size));
    const safePage = Math.min(page, totalPages - 1);
    const pagedItems = byTab.slice(safePage * size, (safePage + 1) * size);

    return createMockSuccessResponse<AdminAuditListResponseData>(
      {
        items: pagedItems,
        total,
        page: safePage,
        size,
        totalPages,
        categoryCounts,
        summaryStats: {
          totalEvents: inMemoryAdminLogs.length,
          securityAlertsCount: inMemoryAdminLogs.filter(
            (l) => l.severity === 'CRITICAL' || l.severity === 'WARNING'
          ).length,
          automatedEventsCount: inMemoryAdminLogs.filter((l) => l.isAutomated).length,
        },
      },
      'Lấy nhật ký hệ thống thành công!'
    );
  },
};

/* ---------- 7. MEMBER REPORTS (POST /reports & GET /me/reports) ---------- */
let inMemoryMemberReports: MemberReportDTO[] = [
  {
    reportId: 108,
    targetType: 'ITEM',
    targetId: 1,
    targetLabel: 'Giáo trình Cấu trúc Dữ liệu & Giải thuật (ĐHQG)',
    reason: 'FRAUD',
    description:
      'Người bán yêu cầu chuyển cọc MoMo 50k trước khi xuống sảnh BA3 KTX Khu B để xem sách.',
    status: 'OPEN',
    adminNote: null,
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  {
    reportId: 104,
    targetType: 'ITEM',
    targetId: 4,
    targetLabel: 'Balo laptop chống sốc chống nước',
    reason: 'NO_SHOW',
    description: 'Đã hẹn tại sảnh AH1 nhưng người đăng đổi giờ trễ và hẹn ra ngoài khuôn viên vắng vẻ.',
    status: 'IN_REVIEW',
    adminNote: 'BQT KTX đang liên hệ hai bên để xác minh điểm hẹn an toàn.',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
  },
  {
    reportId: 101,
    targetType: 'USER',
    targetId: 99,
    targetLabel: 'MinhTran_99 • Ghế xoay văn phòng KTX Khu B',
    reason: 'FRAUD',
    description: 'Gửi QR MoMo đòi cọc giữ ghế 100k rồi chặn tin nhắn.',
    status: 'RESOLVED',
    adminNote: 'BQT đã xác minh vi phạm, khóa tài khoản vĩnh viễn và gỡ toàn bộ tin đăng.',
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(),
  },
];

export const mockReportService = {
  createReport: async (
    payload: CreateMemberReportRequest & { targetLabel?: string; proofFileNames?: string[] }
  ): Promise<ApiResponse<MemberReportDTO>> => {
    await delay(350);
    const nextId = Math.max(200, ...inMemoryMemberReports.map((r) => r.reportId + 1));
    const nowIso = new Date().toISOString();
    const targetItem = inMemoryItems.find(
      (i) => String(i.itemId) === String(payload.targetId)
    );
    const label =
      payload.targetLabel ||
      targetItem?.title ||
      (payload.targetType === 'ITEM'
        ? `Bài đăng #${payload.targetId}`
        : `Tài khoản #${payload.targetId}`);

    const created: MemberReportDTO = {
      reportId: nextId,
      targetType: payload.targetType,
      targetId: Number(payload.targetId) || 1,
      targetLabel: label,
      reason: payload.reason,
      description: payload.description,
      status: 'OPEN',
      adminNote: payload.proofFileNames?.length
        ? `Đã đính kèm ${payload.proofFileNames.length} ảnh minh họa trên FE.`
        : null,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    inMemoryMemberReports = [created, ...inMemoryMemberReports];

    const reasonTitleMap: Record<CreateMemberReportRequest['reason'], string> = {
      FRAUD: 'Dấu hiệu lừa đảo / Yêu cầu chuyển cọc trước',
      NO_SHOW: 'Bùng kèo / Hẹn sai cam kết',
      SPAM: 'Spam bài viết / Tài khoản giả mạo',
      COPYRIGHT: 'Tài liệu cấm lưu hành / Vi phạm bản quyền',
      INAPPROPRIATE: 'Nội dung không phù hợp / Hàng sai mô tả',
      OTHER: 'Báo cáo vi phạm khác từ sinh viên',
    };

    inMemoryAdminReports = [
      {
        id: `rp-${nextId}`,
        code: `RP-${nextId}`,
        submittedAtLabel: 'Vừa xong',
        elapsedMinutes: 0,
        slaLimitMinutes: payload.reason === 'FRAUD' ? 30 : 120,
        status: 'PENDING',
        severity: payload.reason === 'FRAUD' || payload.reason === 'COPYRIGHT' ? 'CRITICAL' : 'WARNING',
        reasonCode:
          payload.reason === 'FRAUD'
            ? 'MOMO_DEPOSIT'
            : payload.reason === 'SPAM'
            ? 'SPAM'
            : payload.reason === 'COPYRIGHT'
            ? 'RESTRICTED_DOCS'
            : payload.reason === 'NO_SHOW'
            ? 'UNSAFE_MEETUP'
            : 'WRONG_DESCRIPTION',
        reasonTitle: reasonTitleMap[payload.reason],
        summary: payload.description,
        evidenceLabel: payload.proofFileNames?.length
          ? `${payload.proofFileNames.length} ảnh đính kèm`
          : 'Không có tệp',
        hasImageEvidence: Boolean(payload.proofFileNames?.length),
        evidences: [],
        chatExcerpts: [],
        systemLogs: [
          {
            id: `log-rp-${nextId}`,
            timestamp: 'Vừa xong',
            event: 'MEMBER_REPORT_CREATED',
            detail: `Sinh viên gửi báo cáo ${payload.targetType} #${payload.targetId}.`,
          },
        ],
        primaryActionLabel: 'Khóa tin & Xử lý',
        defaultSanction: 'HIDE_POST',
        campusScope: 'KTX_B',
        target: {
          kind: payload.targetType === 'USER' ? 'ACCOUNT' : 'POST',
          title: label,
          accountHandle: targetItem?.author?.fullName || `User #${payload.targetId}`,
          studentInfo: targetItem?.campusName || 'ĐHQG TP.HCM',
          thumbnailUrl: targetItem?.images?.[0]?.imageUrl,
          isVerifiedStudent: true,
          trustScore: targetItem?.author?.trustScore ?? 4.5,
          priorViolations: 0,
          postCode: `#${payload.targetId}`,
        },
        reporter: {
          kind: 'STUDENT',
          name: 'Lý Thế An (Bạn)',
          badgeLabel: 'Sinh viên ĐHQG',
        },
      },
      ...inMemoryAdminReports,
    ];

    return createMockSuccessResponse(
      created,
      'Đã gửi báo cáo vi phạm thành công! Ban Quản Trị sẽ xem xét trong 1–2 giờ.'
    );
  },

  getMyReports: async (params?: {
    status?: string;
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<MemberReportDTO>> => {
    await delay(240);
    const filtered =
      params?.status && params.status !== 'ALL'
        ? inMemoryMemberReports.filter((r) => r.status === params.status)
        : inMemoryMemberReports;
    return createMockPaginatedResponse(filtered, params?.page || 0, params?.size || 10);
  },
};

/* ---------- 8. USER REVIEWS & REPUTATION (GET /users/:userId/reviews) ---------- */
export const mockReviewService = {
  getUserReviews: async (
    userId: string | number,
    params?: { page?: number; size?: number }
  ): Promise<ApiResponse<ReceivedReviewsResponse>> => {
    await delay(250);
    const page = Number(params?.page ?? 0);
    const size = Number(params?.size ?? 10);

    const mockReviews = [
      {
        reviewId: 501,
        reviewerName: 'Nguyễn Minh Quân',
        rating: 5,
        comment:
          'Bạn hẹn rất đúng giờ tại sảnh BA3 KTX Khu B, giáo trình còn mới bọc nilon cẩn thận và tặng kèm đề cương.',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        reviewId: 502,
        reviewerName: 'Lê Thảo Vy (UEL)',
        rating: 5,
        comment: 'Trao đổi nhiệt tình, test máy tính trực tiếp tại sảnh căn tin rất yên tâm.',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        reviewId: 503,
        reviewerName: 'Phạm Đức Anh (KTMT)',
        rating: 4,
        comment: 'Sách đúng mô tả 90%, trao đổi nhanh gọn vào giờ nghỉ trưa.',
        createdAt: new Date(Date.now() - 9 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        reviewId: 504,
        reviewerName: 'Trần Hoàng Nam',
        rating: 5,
        comment: 'Tặng đồ 0đ cho tân sinh viên rất có tâm, cảm ơn bạn nhiều!',
        createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    const matchedItem = inMemoryItems.find(
      (i) => String(i.userId) === String(userId) || String(i.author?.userId) === String(userId)
    );
    const trustScore = matchedItem?.author?.trustScore ?? 4.85;
    const paged = mockReviews.slice(page * size, (page + 1) * size);

    return createMockSuccessResponse<ReceivedReviewsResponse>(
      {
        content: paged,
        trustScore,
        page,
        size,
        totalElements: mockReviews.length,
        totalPages: Math.max(1, Math.ceil(mockReviews.length / size)),
      },
      'Lấy danh sách đánh giá uy tín thành công!'
    );
  },
};

/* ---------- 9. CONVERSATIONS & MESSAGES (/conversations/*) ---------- */
const inMemoryConversations: ConversationDTO[] = [
  {
    conversationId: 101,
    itemId: 1,
    userOneId: 1,
    userTwoId: 2,
    lastMessageAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    otherUser: {
      userId: 2,
      fullName: 'Minh Anh',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
    },
    item: {
      itemId: 1,
      title: 'Giáo trình Cấu trúc Dữ liệu & Giải thuật (IT003)',
      status: 'AVAILABLE',
    },
    unreadCount: 1,
  },
];

const inMemoryChatMessages: Record<string, ChatMessageDTO[]> = {
  '101': [
    {
      messageId: 1,
      conversationId: 101,
      senderId: 2,
      messageType: 'TEXT',
      content: 'Chào bạn, giáo trình IT003 còn sẵn ở KTX Khu B không ạ?',
      isRead: true,
      createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    },
    {
      messageId: 2,
      conversationId: 101,
      senderId: 1,
      messageType: 'TEXT',
      content: 'Vẫn còn nha bạn, chiều 17h mình ở sảnh BA3.',
      isRead: false,
      createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    },
  ],
};

export const mockChatService = {
  createOrGetConversation: async (
    payload: ConversationCreateRequest
  ): Promise<ApiResponse<ConversationDTO>> => {
    await delay(200);
    const existing = inMemoryConversations.find(
      (c) =>
        Number(c.itemId) === Number(payload.itemId) &&
        (c.userTwoId === payload.otherUserId || c.userOneId === payload.otherUserId)
    );
    if (existing) {
      return createMockSuccessResponse(existing, 'Đã mở lại hội thoại.');
    }

    const item = inMemoryItems.find((i) => Number(i.itemId) === Number(payload.itemId));
    const created: ConversationDTO = {
      conversationId: Date.now(),
      itemId: payload.itemId,
      userOneId: 1,
      userTwoId: payload.otherUserId,
      lastMessageAt: new Date().toISOString(),
      otherUser: {
        userId: payload.otherUserId,
        fullName: item?.author?.fullName || 'Sinh viên UniPass',
        avatar: null,
      },
      item: {
        itemId: payload.itemId,
        title: item?.title || `Bài đăng #${payload.itemId}`,
        status: item?.status || 'AVAILABLE',
      },
      unreadCount: 0,
    };
    inMemoryConversations.unshift(created);
    inMemoryChatMessages[String(created.conversationId)] = [];
    return createMockSuccessResponse(created, 'Đã tạo hội thoại mới.');
  },

  getMyConversations: async (params?: {
    page?: number;
    size?: number;
  }): Promise<PaginatedResponse<ConversationDTO>> => {
    await delay(200);
    return createMockPaginatedResponse(
      inMemoryConversations,
      params?.page || 0,
      params?.size || 20
    );
  },

  getConversationDetail: async (
    conversationId: string | number
  ): Promise<ApiResponse<ConversationDTO>> => {
    await delay(180);
    const found = inMemoryConversations.find(
      (c) => String(c.conversationId) === String(conversationId)
    );
    return createMockSuccessResponse(found || inMemoryConversations[0]);
  },

  getMessages: async (
    conversationId: string | number,
    params?: { afterId?: number; size?: number }
  ): Promise<ApiResponse<ChatMessageCursorPage>> => {
    await delay(180);
    const list = inMemoryChatMessages[String(conversationId)] || [];
    const afterId = Number(params?.afterId ?? 0);
    const filtered = list.filter((m) => m.messageId > afterId);
    const lastId = filtered.length > 0 ? filtered[filtered.length - 1].messageId : afterId;
    return createMockSuccessResponse<ChatMessageCursorPage>({
      content: filtered,
      hasMore: false,
      nextAfterId: lastId,
    });
  },

  sendMessage: async (
    conversationId: string | number,
    payload: ChatMessageCreateRequest
  ): Promise<ApiResponse<ChatMessageDTO>> => {
    await delay(180);
    const key = String(conversationId);
    const list = inMemoryChatMessages[key] || [];
    const nextMsgId = (list[list.length - 1]?.messageId || 0) + 1;
    const msg: ChatMessageDTO = {
      messageId: nextMsgId,
      conversationId: Number(conversationId),
      senderId: 1,
      messageType: payload.messageType,
      content: payload.content,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    inMemoryChatMessages[key] = [...list, msg];
    return createMockSuccessResponse(msg, 'Đã gửi tin nhắn!');
  },

  markAsRead: async (
    conversationId: string | number,
    payload: ReadReceiptRequest
  ): Promise<ApiResponse<null>> => {
    await delay(120);
    const key = String(conversationId);
    const list = inMemoryChatMessages[key] || [];
    inMemoryChatMessages[key] = list.map((m) =>
      m.messageId <= payload.throughMessageId ? { ...m, isRead: true } : m
    );
    return createMockSuccessResponse(null, 'Đã đánh dấu đã đọc.');
  },
};
