import { axiosClient } from '@/api/axiosClient';
import { ENV } from '@/configs/env';
import { ENDPOINTS } from '@/api/endpoints';
import { ApiResponse } from '@/types/api';
import { mockMyPostDetail } from '@/mocks/data/mockPosts';
import {
  CreatePostDTO,
  MyPostDetailData,
  PostStatus,
  ItemRequest,
  BackendItem,
  ItemImageDTO,
} from '../types';

const STATUS_BADGE_MAP: Record<PostStatus, string> = {
  AVAILABLE: 'ĐANG HIỂN THỊ • SẴN SÀNG',
  NEGOTIATING: 'ĐANG THƯƠNG LƯỢNG',
  COMPLETED: 'HOÀN TẤT • ĐÃ PASS',
  HIDDEN: 'TẠM ẨN TIN',
  PENDING_APPROVAL: 'CHỜ KIỂM DUYỆT',
};

const normalizeToMyPostDetail = (
  raw: MyPostDetailData | BackendItem,
  fallbackId: string | number
): MyPostDetailData => {
  if ('specs' in raw && 'handover' in raw && Array.isArray(raw.buyerRequests)) {
    return raw;
  }

  const item = raw as BackendItem;
  const normalizedStatus: PostStatus =
    item.status === 'RESERVED'
      ? 'NEGOTIATING'
      : item.status === 'PENDING' || item.status === 'REJECTED'
      ? 'PENDING_APPROVAL'
      : item.status;

  const price = item.price ?? 0;
  const originalPrice =
    item.originalPrice ?? (price > 0 ? Math.round(price * 1.4) : undefined);
  const savingsPercent =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : undefined;

  return {
    id: String(item.itemId || fallbackId),
    code: `#SVP-${item.itemId || fallbackId}`,
    title: item.title || mockMyPostDetail.title,
    status: normalizedStatus,
    statusBadgeText:
      STATUS_BADGE_MAP[normalizedStatus] || mockMyPostDetail.statusBadgeText,
    postedTimeText: item.createdAt
      ? new Date(item.createdAt).toLocaleString('vi-VN')
      : mockMyPostDetail.postedTimeText,
    verifiedByText: mockMyPostDetail.verifiedByText,
    price,
    originalPrice,
    savingsPercent,
    paymentMethodsText:
      item.type === 'GIVEAWAY'
        ? 'Trao tặng miễn phí 0đ tại khuôn viên trường / KTX'
        : item.type === 'EXCHANGE'
        ? `Đổi ngang: ${item.desiredExchange || 'Đồ dùng học tập tương đương'}`
        : mockMyPostDetail.paymentMethodsText,
    courseCode: item.courseCode || item.category || 'ĐHQG',
    university: item.author?.universityShort
      ? `${item.author.universityShort} • ĐHQG TP.HCM`
      : mockMyPostDetail.university,
    semesterAndBatch: mockMyPostDetail.semesterAndBatch,
    conditionPercent: item.itemCondition ?? 90,
    curriculumBadgeText: mockMyPostDetail.curriculumBadgeText,
    description: item.description || mockMyPostDetail.description,
    specs: {
      ...mockMyPostDetail.specs,
      facultyDept: item.category || mockMyPostDetail.specs.facultyDept,
    },
    images:
      item.images && item.images.length > 0
        ? item.images.map((img, idx) => ({
            id: String(img.imageId || idx + 1),
            url: img.imageUrl,
            label: img.isThumbnail ? 'Ảnh chính' : `Ảnh ${idx + 1}`,
          }))
        : mockMyPostDetail.images,
    handover: {
      ...mockMyPostDetail.handover,
      buildingName: item.campusName || mockMyPostDetail.handover.buildingName,
    },
    analytics: mockMyPostDetail.analytics,
    buyerRequests: mockMyPostDetail.buyerRequests,
    totalConversationsCount: mockMyPostDetail.totalConversationsCount,
    qrHandoverCode: `UNIPASS_HANDOVER_SVP${item.itemId || fallbackId}_VERIFIED`,
  };
};

export const postApi = {
  getMyPostManageDetail: async (
    id: string | number
  ): Promise<ApiResponse<MyPostDetailData>> => {
    const response = (await axiosClient.get(
      ENDPOINTS.POSTS.MY_POST_DETAIL(id)
    )) as unknown as ApiResponse<MyPostDetailData | BackendItem>;

    return {
      ...response,
      data: normalizeToMyPostDetail(response.data, id),
    };
  },

  updatePostStatus: (
    id: string | number,
    status: PostStatus
  ): Promise<ApiResponse<{ id: string; status: PostStatus } | null>> => {
    if (status === 'HIDDEN' && !ENV.USE_MOCK) {
      return axiosClient.delete(ENDPOINTS.ITEMS.DELETE(id));
    }
    return axiosClient.patch(ENDPOINTS.POSTS.UPDATE_STATUS(id), { status });
  },

  deletePost: (id: string | number): Promise<ApiResponse<null>> => {
    return axiosClient.delete(ENDPOINTS.ITEMS.DELETE(id));
  },

  createPost: (payload: CreatePostDTO | ItemRequest): Promise<ApiResponse<BackendItem>> => {
    return axiosClient.post(ENDPOINTS.ITEMS.CREATE, payload);
  },

  updatePost: (
    id: string | number,
    payload: Partial<CreatePostDTO | ItemRequest>
  ): Promise<ApiResponse<BackendItem>> => {
    return axiosClient.put(ENDPOINTS.ITEMS.UPDATE(id), payload);
  },

  uploadImages: (
    id: string | number,
    files: File[]
  ): Promise<ApiResponse<ItemImageDTO[]>> => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    return axiosClient.post(ENDPOINTS.ITEMS.UPLOAD_IMAGES(id), formData);
  },

  deleteImage: (
    id: string | number,
    imageId: string | number
  ): Promise<ApiResponse<null>> => {
    return axiosClient.delete(ENDPOINTS.ITEMS.DELETE_IMAGE(id, imageId));
  },

  setThumbnail: (
    id: string | number,
    imageId: string | number
  ): Promise<ApiResponse<null>> => {
    return axiosClient.put(ENDPOINTS.ITEMS.SET_THUMBNAIL(id, imageId));
  },

  getImageContentUrl: (id: string | number, imageId: string | number): string => {
    return `${ENV.API_BASE_URL}${ENDPOINTS.ITEMS.IMAGE_CONTENT(id, imageId)}`;
  },
};
