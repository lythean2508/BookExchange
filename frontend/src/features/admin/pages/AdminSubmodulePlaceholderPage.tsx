import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Wrench } from 'lucide-react';

import { ROUTES } from '@/constants/routes';

const SECTION_LABELS: Record<string, { title: string; description: string }> = {
  [ROUTES.ADMIN.POSTS]: {
    title: 'Kiểm duyệt tin đăng mới',
    description:
      'Phân hệ kiểm duyệt tin đăng sinh viên, xử lý các bài vi phạm bản quyền giáo trình trước khi hiển thị công khai.',
  },
  [ROUTES.ADMIN.REPORTS]: {
    title: 'Xử lý báo cáo vi phạm',
    description:
      'Tiếp nhận các báo cáo nghi vấn cọc tiền, giả mạo MSSV hoặc hành vi bom hẹn tại các sảnh KTX.',
  },
  [ROUTES.ADMIN.USERS]: {
    title: 'Quản lý người dùng & Khóa tài khoản',
    description:
      'Tra cứu hồ sơ sinh viên theo email .edu.vn, điểm uy tín và xử lý khóa/mở khóa tài khoản vi phạm.',
  },
  [ROUTES.ADMIN.CATEGORIES]: {
    title: 'Quản lý Danh mục & Mã môn học',
    description:
      'Cập nhật danh sách mã môn học (IT003, MA006, PH002...) và cấu trúc danh mục đồ dùng ký túc xá.',
  },
  [ROUTES.ADMIN.LOGS]: {
    title: 'Nhật ký hoạt động hệ thống',
    description:
      'Theo dõi lịch sử kiểm duyệt, thay đổi trạng thái giao dịch và các thao tác quản trị gần đây.',
  },
};

export const AdminSubmodulePlaceholderPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const meta = SECTION_LABELS[location.pathname] || {
    title: 'Phân hệ Quản trị đang phát triển',
    description:
      'Tính năng này thuộc bước mở rộng tiếp theo của cổng Ban Quản Trị UniPass.',
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E6DACD] p-10 shadow-warm-xs flex flex-col items-center justify-center text-center max-w-xl mx-auto my-8 font-body">
      <div className="w-14 h-14 rounded-2xl bg-[#FDF3E1] border border-[#F5D7B2] text-[#D35400] flex items-center justify-center mb-4">
        <Wrench className="w-7 h-7" />
      </div>
      <h2 className="font-heading font-bold text-xl text-[#2D241E]">
        {meta.title}
      </h2>
      <p className="text-sm text-[#756A63] mt-2 leading-relaxed">
        API cho chức năng này chưa có trong backend hiện tại. Màn hình chỉ hiển thị thông tin, chưa hỗ trợ thao tác.
      </p>
      <button
        type="button"
        onClick={() => navigate(ROUTES.ADMIN.DASHBOARD)}
        className="mt-6 h-10 px-5 rounded-xl bg-[#D35400] hover:bg-[#B94600] text-white text-xs font-bold inline-flex items-center gap-2 shadow-warm-xs cursor-pointer transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại Tổng quan Admin</span>
      </button>
    </div>
  );
};

export default AdminSubmodulePlaceholderPage;
