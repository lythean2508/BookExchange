export type ReportReason =
  | 'SCAM_DEPOSIT' // Dấu hiệu lừa đảo / Yêu cầu chuyển cọc trước -> FRAUD
  | 'WRONG_DESCRIPTION' // Sản phẩm không đúng mô tả / Hư hỏng nặng không báo trước -> INAPPROPRIATE
  | 'NO_SHOW' // Bùng kèo / Không đến điểm hẹn đúng giờ -> NO_SHOW
  | 'FAKE_STUDENT_SPAM' // Tài khoản giả mạo sinh viên / Spam / Đăng bài hàng loạt -> SPAM
  | 'PROHIBITED_COPYRIGHT' // Hàng cấm / Vi phạm bản quyền / Tài liệu cấm lưu hành -> COPYRIGHT
  | 'HARASSMENT' // Hành vi khiếm nhã / Quấy rối khi nhắn tin trao đổi -> INAPPROPRIATE
  | 'OTHER'; // Lý do khác -> OTHER

export interface CreateReportPayload {
  target_type: 'ITEM' | 'USER';
  target_id: number | string; // FK item_id / user_id bị báo cáo
  reporter_id: number | string; // FK user_id của sinh viên (mock reference)
  reason: ReportReason;
  description: string;
  proof_images?: File[]; // Giữ lại UI đính kèm ảnh chờ BE hỗ trợ thêm upload
}

export interface ReportTargetProduct {
  item_id: number | string;
  title: string;
  price: number | null;
  seller_name: string;
  campus_name: string;
}

export interface ReportItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: ReportTargetProduct;
  targetType?: 'ITEM' | 'USER';
  reporterId?: number | string;
  onSubmitSuccess?: (payload: CreateReportPayload) => void;
}
