export interface ProductImageItem {
  image_id: number;
  image_url: string;
  label: string; // "Bìa trước", "Gáy & bìa sau", "Trang ghi chú"
  is_thumbnail: boolean;
}

export interface ProductSellerInfo {
  user_id: number;
  full_name: string;
  avatar?: string;
  university_role: string; // "SV ĐHQG"
  bio_faculty: string; // "Sinh viên Năm 3 • Khoa Công nghệ Thông tin"
  trust_score: number; // 4.9
  total_completed_trades: number; // 18
}

export interface ProductSubjectInfo {
  subject_code: string;
  subject_name: string;
  faculty_university: string;
}

export interface ProductCampusInfo {
  campus_name: string;
  safe_meeting_spot: string; // VD: "Toà BA3, KTX Khu B • Hẹn tại sảnh tầng 1 hoặc căng tin B2"
}

export interface ProductDetailData {
  item_id: number | string;
  title: string;
  trade_type: 'SELL' | 'EXCHANGE' | 'GIVEAWAY';
  price: number | null;
  original_price?: number | null;
  desired_exchange?: string;
  item_condition: string; // VD: "Mới 90% (ít highlight)"
  condition_notes: string[]; // Các dòng bullet point kiểm tra thực tế
  subject?: ProductSubjectInfo;
  campus: ProductCampusInfo;
  created_at: string;
  images: ProductImageItem[];
  seller: ProductSellerInfo;
}

export interface NearbyRecommendationItem {
  item_id: number | string;
  title: string;
  trade_type: 'SELL' | 'EXCHANGE' | 'GIVEAWAY';
  price: number | null;
  original_price?: number | null;
  desired_exchange?: string;
  condition_percent: number;
  condition_badge?: string; // "Mới 85%", "Mới 95%", v.v.
  location: string;
  image_url: string;
  badge_label: string; // "Tặng 0đ", "Pass rẻ", "Đổi đồ", "Pass nhanh"
  badge_color?: 'green' | 'orange' | 'red';
}

export interface ProductBreadcrumbsProps {
  categoryName?: string;
  subCategoryName?: string;
  title: string;
  className?: string;
}

export interface ProductGalleryProps {
  images: ProductImageItem[];
  itemCondition: string;
  itemTitle: string;
  onReportItem?: () => void;
  product?: import('./report').ReportTargetProduct;
  className?: string;
}

export interface ProductMainInfoProps {
  product: ProductDetailData;
  onMakeBarterOffer?: () => void;
  onSendMessage?: () => void;
  className?: string;
}

export interface ProductSellerCardProps {
  seller: ProductSellerInfo;
  campus: ProductCampusInfo;
  onMessageSeller?: () => void;
  className?: string;
}

export interface NearbyRecommendationsProps {
  items?: NearbyRecommendationItem[];
  campusName?: string;
  onExploreMore?: () => void;
  onSelectItem?: (id: number | string) => void;
  className?: string;
}

export interface ProductDetailPageProps {
  itemId?: string | number;
}
