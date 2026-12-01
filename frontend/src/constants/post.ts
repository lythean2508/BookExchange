import { PostStatus } from '@/features/profile/types';

/**
 * Danh mục bài đăng sản phẩm trên UniPass
 */
export const POST_CATEGORIES = [
  'Tất cả danh mục',
  'CNTT & Phần mềm',
  'Sách & Giáo trình',
  'Đồ dùng phòng KTX',
  'Thiết bị học tập',
] as const;

export type PostCategory = (typeof POST_CATEGORIES)[number];

/**
 * Số lượng bài đăng hiển thị trên một trang ở tab quản lý
 */
export const POST_ITEMS_PER_PAGE = 3;

/**
 * Cấu hình các tab lọc trạng thái bài đăng
 */
export interface PostStatusTabItem {
  key: PostStatus;
  label: string;
}

export const POST_STATUS_TABS: readonly PostStatusTabItem[] = [
  { key: 'all', label: 'Tất cả bài đăng' },
  { key: 'active', label: 'Đang hiển thị' },
  { key: 'completed', label: 'Đã trao đổi / Đã pass' },
  { key: 'hidden', label: 'Tin tạm ẩn' },
] as const;

export const POST_LIST_PAGE_SIZE = 12;

export const TRADE_TYPE_FILTER_OPTIONS = [
  { id: 'ALL', label: 'Tất cả hình thức', badge: '' },
  { id: 'GIVEAWAY', label: 'Cho tặng 0đ', badge: 'Miễn phí' },
  { id: 'EXCHANGE', label: 'Đổi ngang đồ', badge: 'Barter' },
  { id: 'SALE', label: 'Pass thanh lý giá rẻ', badge: '' },
] as const;

export const CAMPUS_AREA_FILTER_OPTIONS = [
  { id: 'ktx-b', label: 'KTX Khu B (ĐHQG TP.HCM)', shortLabel: 'KTX Khu B' },
  { id: 'ktx-a', label: 'KTX Khu A (ĐHQG TP.HCM)', shortLabel: 'KTX Khu A' },
  { id: 'thu-duc', label: 'Cơ sở Thủ Đức (UIT, KHTN, BK)', shortLabel: 'Cơ sở Thủ Đức' },
  { id: 'lang-dh', label: 'Khu vực Làng Đại Học', shortLabel: 'Làng Đại Học' },
] as const;

export const FACULTY_FILTER_OPTIONS = [
  { id: 'se', label: 'Khoa Công nghệ Phần mềm' },
  { id: 'cs', label: 'Khoa Khoa học Máy tính' },
  { id: 'math-physics', label: 'Bộ môn Toán - Lý Đại cương' },
  { id: 'net-sec', label: 'Khoa Mạng máy tính & ATTT' },
] as const;

export const PRICE_RANGE_FILTER_OPTIONS = [
  { id: 'free', label: '0đ (Miễn phí)', minPrice: 0, maxPrice: 0 },
  { id: 'under-30', label: 'Dưới 30.000đ', minPrice: 1, maxPrice: 30000 },
  { id: '30-70', label: '30k – 70k', minPrice: 30000, maxPrice: 70000 },
  { id: 'over-70', label: 'Trên 70.000đ', minPrice: 70000, maxPrice: undefined },
] as const;

export const CONDITION_FILTER_OPTIONS = [
  {
    id: 'above-90',
    label: 'Mới > 90%',
    description: 'Không ghi chú, nguyên bìa',
    minCondition: 90,
    maxCondition: 100,
  },
  {
    id: '70-90',
    label: '70% - 90%',
    description: 'Có note bài tập / highlight',
    minCondition: 70,
    maxCondition: 89,
  },
  {
    id: 'below-70',
    label: 'Dưới 70%',
    description: 'Tài liệu photo, đọc tạm',
    minCondition: 0,
    maxCondition: 69,
  },
] as const;

export const POST_SORT_OPTIONS = [
  { id: 'newest', label: 'Mới đăng nhất' },


  { id: 'price_asc', label: 'Giá thấp đến cao' },
] as const;
