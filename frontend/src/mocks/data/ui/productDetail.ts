import { ProductDetailData, NearbyRecommendationItem } from '@/types';

export const mockProductDetail: ProductDetailData = {
  item_id: 1,
  title: 'Giáo trình Cấu trúc Dữ liệu & Giải thuật (ĐHQG)',
  trade_type: 'EXCHANGE',
  price: 45000,
  original_price: 95000,
  desired_exchange: 'Giao lưu sách Giải tích 2 / OOP C++',
  item_condition: 'Mới 90% (ít highlight)',
  condition_notes: [
    'Sách bản in chuẩn ĐHQG TP.HCM, bìa giữ phẳng phiu, không rách mép hay bong tróc keo gáy.',
    'Có ghi chú công thức thuật toán & pseudocode bằng bút chì ở chương 4 & 5 (dễ dàng tẩy sạch nếu bạn muốn).',
    'Tặng kèm: Tập tài liệu tóm tắt phân tích độ phức tạp thời gian Big-O chép tay 8 trang cực kỳ dễ hiểu.',
  ],
  subject: {
    subject_code: 'IT003',
    subject_name: 'Cấu trúc Dữ liệu & Giải thuật',
    faculty_university: 'Khoa CNTT - ĐH KHTN / UIT',
  },
  campus: {
    campus_name: 'KTX Khu B, ĐHQG',
    safe_meeting_spot: 'Toà BA3, KTX Khu B • Hẹn tại sảnh tầng 1 hoặc căng tin B2.',
  },
  created_at: '2 giờ trước',
  images: [
    {
      image_id: 1,
      image_url:
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=1000',
      label: 'Bìa trước',
      is_thumbnail: true,
    },
    {
      image_id: 2,
      image_url:
        'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=1000',
      label: 'Gáy & bìa sau',
      is_thumbnail: false,
    },
    {
      image_id: 3,
      image_url:
        'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=1000',
      label: 'Trang ghi chú',
      is_thumbnail: false,
    },
  ],
  seller: {
    user_id: 101,
    full_name: 'Nguyễn Văn An',
    avatar:
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150',
    university_role: 'SV ĐHQG',
    bio_faculty: 'Sinh viên Năm 3 • Khoa Công nghệ Thông tin',
    trust_score: 4.9,
    total_completed_trades: 18,
  },
};

export const mockNearbyRecommendations: NearbyRecommendationItem[] = [
  {
    item_id: 201,
    title: 'Giáo trình Đại số Tuyến tính & Bài tập (Khoa Toán – ĐHQG)',
    trade_type: 'GIVEAWAY',
    price: 0,
    condition_percent: 85,
    condition_badge: 'Mới 85%',
    location: 'KTX Khu B • Toà B5',
    image_url:
      'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=500',
    badge_label: 'Tặng 0đ',
    badge_color: 'green',
  },
  {
    item_id: 202,
    title: 'Giáo trình Giải tích 1 ĐHQG TP.HCM (Kèm đáp án bài tập)',
    trade_type: 'SELL',
    price: 35000,
    original_price: 90000,
    condition_percent: 95,
    condition_badge: 'Mới 95%',
    location: 'KTX Khu B • Toà BA4',
    image_url:
      'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=500',
    badge_label: 'Pass rẻ',
    badge_color: 'orange',
  },
  {
    item_id: 203,
    title: 'Balo laptop chống sốc 15.6 inch chống nước đi học',
    trade_type: 'EXCHANGE',
    price: null,
    desired_exchange: 'Muốn đổi chuột không dây',
    condition_percent: 90,
    condition_badge: 'Mới 90%',
    location: 'KTX Khu B • Toà C2',
    image_url:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=500',
    badge_label: 'Đổi đồ',
    badge_color: 'green',
  },
  {
    item_id: 204,
    title: 'Máy tính khoa học Casio FX-580VN X (Bảo hành chính hãng)',
    trade_type: 'SELL',
    price: 290000,
    original_price: 650000,
    condition_percent: 98,
    condition_badge: 'Mới 98%',
    location: 'KTX Khu B • Toà BA1',
    image_url:
      'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?auto=format&fit=crop&q=80&w=500',
    badge_label: 'Pass nhanh',
    badge_color: 'red',
  },
];
