import { NotificationItem } from '@/types';

export const mockNotifications: NotificationItem[] = [
  {
    notification_id: 1,
    user_id: 99,
    title: 'Phê duyệt tin đăng',
    message:
      'Ban Quản Trị đã phê duyệt bài đăng: **"Giáo trình Cấu trúc Dữ liệu & Giải thuật (IT003)"**. Tin của bạn đã hiển thị công khai trên bảng tin UIT & KTX.',
    type: 'SYSTEM_APPROVAL',
    reference_id: 101,
    is_read: false,
    created_at: '15 phút trước',
    metadata: {
      badge_label: 'Đã kiểm duyệt',
    },
  },
  {
    notification_id: 2,
    user_id: 99,
    title: 'Đề xuất trao đổi món đồ',
    message:
      '**Bình Nguyễn** đã gửi đề xuất đổi món: **"Kit thực hành Arduino UNO"** lấy **"Giáo trình Vi tích phân 1B"** của bạn.',
    type: 'EXCHANGE_OFFER',
    reference_id: 202,
    is_read: false,
    created_at: '1 giờ trước',
    sender: {
      user_id: 1,
      full_name: 'Bình Nguyễn',
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
      faculty_campus: 'SV Khoa MMT - UIT',
    },
    metadata: {
      offered_item_title: 'Kit thực hành Arduino UNO',
      target_item_title: 'Giáo trình Vi tích phân 1B',
    },
  },
  {
    notification_id: 3,
    user_id: 99,
    title: 'Tin nhắn hẹn giao dịch',
    message:
      "**Thế An** vừa nhắn tin: *'Khoảng 18h30 mình gặp nhau ở sảnh KTX Khu B (Tòa BA5) để lấy sách nhé!'*",
    type: 'CHAT_MESSAGE',
    reference_id: 303,
    is_read: false,
    created_at: '3 giờ trước',
    sender: {
      user_id: 2,
      full_name: 'Thế An',
      avatar:
        'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&q=80&w=120',
      faculty_campus: 'SV KTX Khu B',
    },
    metadata: {
      meeting_location: 'Sảnh KTX Khu B (Tòa BA5)',
    },
  },
  {
    notification_id: 4,
    user_id: 99,
    title: 'Giao dịch hoàn tất & Đánh giá',
    message:
      'Giao dịch thành công! Hãy đánh giá uy tín cho bạn **Minh Thư** để cộng điểm tín nhiệm sinh viên xanh.',
    type: 'TRANSACTION_REVIEW',
    reference_id: 404,
    is_read: true,
    created_at: 'Hôm qua',
    metadata: {
      target_user_name: 'Minh Thư',
    },
  },
  {
    notification_id: 5,
    user_id: 99,
    title: 'Đề xuất đổi đồ thành công',
    message:
      'Bạn **Hoàng Nam** đã xác nhận trao đổi chiếc **"Chuột không dây Logitech M331"** với giáo trình của bạn.',
    type: 'EXCHANGE_OFFER',
    reference_id: 505,
    is_read: true,
    created_at: '2 ngày trước',
    sender: {
      user_id: 3,
      full_name: 'Hoàng Nam',
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
      faculty_campus: 'SV Bách Khoa (HCMUT)',
    },
    metadata: {
      offered_item_title: 'Chuột không dây Logitech M331',
    },
  },
];
