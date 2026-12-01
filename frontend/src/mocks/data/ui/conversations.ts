import { ConversationItem, ChatMessage } from '@/types';

export const mockConversations: ConversationItem[] = [
  {
    conversation_id: 1,
    item_id: 202,
    partner: {
      user_id: 1,
      full_name: 'Bình Nguyễn',
      university: 'UIT',
      avatar:
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
      is_online: true,
      response_time: 'Phản hồi trong 5 phút',
    },
    last_message: {
      content: 'Hẹn bạn 20h tại sảnh BA5 nhé!',
      created_at: 'Vừa xong',
      is_read: false,
    },
    trade_context: {
      type: 'EXCHANGE',
      title: '⇄ Đổi Arduino ⇄ Vi tích phân',
      subtitle: 'Kit Arduino UNO R3 ⇄ Giáo trình Vi tích phân 1B',
    },
  },
  {
    conversation_id: 2,
    item_id: 105,
    partner: {
      user_id: 2,
      full_name: 'Minh Thư',
      university: 'USSH',
      avatar:
        'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
      is_online: false,
      response_time: 'Phản hồi trong 1 giờ',
    },
    last_message: {
      content: 'Máy Casio còn bảo hành không bạn?',
      created_at: '2 giờ trước',
      is_read: true,
    },
    trade_context: {
      type: 'SELL',
      title: 'Casio fx-580VN X',
      subtitle: 'Máy tính Casio fx-580VN X nguyên tem',
    },
  },
  {
    conversation_id: 3,
    item_id: 301,
    partner: {
      user_id: 3,
      full_name: 'Hoàng Nam',
      university: 'Bách Khoa',
      avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
      is_online: true,
      response_time: 'Thường trả lời ngay',
    },
    last_message: {
      content: 'Mình muốn xin bộ thước vẽ 0đ...',
      created_at: 'Hôm qua',
      is_read: true,
    },
    trade_context: {
      type: 'GIVEAWAY',
      title: '🎁 Tặng đồ 0đ KTX',
      subtitle: 'Bộ thước vẽ kỹ thuật & Eke sinh viên',
    },
  },
];

export const mockChatMessagesMap: Record<number, ChatMessage[]> = {
  1: [
    {
      message_id: 1001,
      conversation_id: 1,
      sender_id: 1, // Bình Nguyễn
      content:
        'Chào An, kit Arduino của mình còn mới 95%, đầy đủ cáp nạp. Mình đổi ngang lấy cuốn Vi tích phân 1B của bạn được không?',
      message_type: 'ITEM_OFFER',
      created_at: '19:45',
      attachment: {
        image_url:
          'https://images.unsplash.com/photo-1553406830-ef2513450d76?auto=format&fit=crop&q=80&w=600',
        title: 'Kit Arduino UNO R3 (đầy đủ cáp)',
        caption: 'Kit Arduino UNO R3 (đầy đủ cáp)',
      },
    },
    {
      message_id: 1002,
      conversation_id: 1,
      sender_id: 99, // Current User (An)
      content:
        'Oke bạn nhé, sách mình không ghi chú bút bi, còn nguyên bìa. Tối nay bạn có ở KTX Khu B không?',
      message_type: 'TEXT',
      created_at: '19:48',
    },
    {
      message_id: 1003,
      conversation_id: 1,
      sender_id: 1, // Bình Nguyễn
      content: 'Hẹn bạn 20h tại sảnh BA5 nhé!',
      message_type: 'MEETING_LOCATION',
      created_at: '19:50',
      attachment: {
        title: 'Sảnh KTX Khu B (Tòa BA5)',
      },
    },
  ],
  2: [
    {
      message_id: 2001,
      conversation_id: 2,
      sender_id: 2,
      content: 'Chào bạn, máy Casio fx-580VN X còn bảo hành không bạn?',
      message_type: 'TEXT',
      created_at: '14:20',
    },
    {
      message_id: 2002,
      conversation_id: 2,
      sender_id: 99,
      content: 'Máy còn bảo hành chính hãng Bitex đến tháng 12/2026 bạn nhé!',
      message_type: 'TEXT',
      created_at: '14:25',
    },
  ],
  3: [
    {
      message_id: 3001,
      conversation_id: 3,
      sender_id: 3,
      content: 'Mình muốn xin bộ thước vẽ 0đ bạn tặng được không?',
      message_type: 'TEXT',
      created_at: 'Hôm qua',
    },
  ],
};
