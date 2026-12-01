import { ENV } from '@/configs/env';
import React, { useState } from 'react';
import { Megaphone, Send, X } from 'lucide-react';

import { useToast } from '@/components/feedback/Toast';

import { AdminAnnouncementModalProps } from '../types';

export const AdminAnnouncementModal: React.FC<AdminAnnouncementModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { showToast } = useToast();
  const [targetCampus, setTargetCampus] = useState('Tất cả KTX ĐHQG TP.HCM');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if(!ENV.USE_MOCK){showToast({type:'info',message:'Chức năng gửi thông báo chưa khả dụng.'});return;}

    showToast({
      type: 'success',
      message: `Đã phát thông báo "${title.trim()}" tới sinh viên tại ${targetCampus}!`,
    });
    setTitle('');
    setContent('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in-0 duration-150 font-body"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[480px] max-w-full bg-white rounded-2xl p-6 border border-[#E6DACD] shadow-warm-lg"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#EFE6DC]">
          <div className="flex items-center gap-2 text-[#9E3D00]">
            <Megaphone className="w-5 h-5" />
            <h3 className="font-heading font-bold text-base text-[#2D241E]">
              Gửi thông báo toàn khu KTX
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="text-[#756A63] hover:text-[#2D241E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#2D241E] mb-1.5">
              Khu vực nhận thông báo
            </label>
            <select
              value={targetCampus}
              onChange={(e) => setTargetCampus(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[#FAF6F0] border border-[#E6DACD] text-xs sm:text-sm text-[#2D241E] focus:outline-none focus:border-[#D35400]"
            >
              <option value="Tất cả KTX ĐHQG TP.HCM">Tất cả KTX ĐHQG TP.HCM</option>
              <option value="KTX Khu B (ĐHQG TP.HCM)">KTX Khu B (ĐHQG TP.HCM)</option>
              <option value="KTX Khu A (ĐHQG TP.HCM)">KTX Khu A (ĐHQG TP.HCM)</option>
              <option value="Cơ sở Thủ Đức (UIT, KHTN, BK)">
                Cơ sở Thủ Đức (UIT, KHTN, BK)
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2D241E] mb-1.5">
              Tiêu đề thông báo
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Chiến dịch Dọn KTX Xanh - Điểm tập kết sảnh BA5"
              className="w-full h-10 px-3 rounded-xl bg-[#FAF6F0] border border-[#E6DACD] text-xs sm:text-sm text-[#2D241E] focus:outline-none focus:border-[#D35400]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2D241E] mb-1.5">
              Nội dung chi tiết
            </label>
            <textarea
              required
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nội dung gửi tới toàn bộ sinh viên..."
              className="w-full p-3 rounded-xl bg-[#FAF6F0] border border-[#E6DACD] text-xs sm:text-sm text-[#2D241E] focus:outline-none focus:border-[#D35400] resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#756A63] hover:bg-[#FAF6F0] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#9E3D00] hover:bg-[#853300] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-warm-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Phát thông báo</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminAnnouncementModal;
