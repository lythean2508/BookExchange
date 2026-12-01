import React from 'react';
import { MapPin, ChevronDown } from 'lucide-react';
import { HandoverLocationSectionProps } from '../../types';

const CAMPUS_STATIONS = [
  'Sảnh KTX Khu B, Tòa BA5 (Khung giờ: 17h30 - 21h00)',
  'Sảnh KTX Khu A, Tòa AH1 (Khung giờ: 17h00 - 20h30)',
  'Thư viện Trung tâm ĐHQG (Khung giờ: 09h00 - 17h00)',
  'Sảnh Tòa E - ĐH Công Nghệ Thông Tin (UIT) (Khung giờ: 11h30 - 13h30)',
  'Căn tin B1 - ĐH Bách Khoa Cơ sở 2 (Khung giờ: 11h30 - 13h00)',
  'Trạm xe buýt KTX Khu B (Khung giờ: 16h30 - 19h00)',
];

export const HandoverLocationSection: React.FC<HandoverLocationSectionProps> = ({
  handoverStation,
  onHandoverStationChange,
  className = '',
}) => {
  return (
    <section
      className={`bg-white rounded-[14px] border border-border-card p-5 sm:p-6 shadow-[0px_2px_8px_rgba(45,36,30,0.05)] transition-all ${className}`}
    >
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <span className="w-6 h-6 rounded-full bg-[#F3E9DD] text-[#9E3D00] flex items-center justify-center font-bold text-xs shrink-0 select-none">
          6
        </span>
        <h2 className="font-heading text-base sm:text-lg font-bold text-[#221A14]">
          Điểm hẹn tại Campus & an toàn
        </h2>
      </div>

      <p className="text-xs sm:text-[13px] text-[#756A63] mt-2 leading-relaxed pl-0 sm:pl-8">
        Ưu tiên các trạm hẹn công cộng trong ký túc xá hoặc sảnh trường để bảo đảm tính minh bạch và an toàn 100%.
      </p>

      {/* Khung chọn điểm hẹn đang Active (Nền #FDF3E1, bo cong 12px, padding 16px) */}
      <div className="mt-4 pl-0 sm:pl-8">
        <div className="bg-[#FDF3E1] border border-[#F1DAC0] rounded-xl p-4">
          <div className="flex items-center gap-2.5 mb-3 select-none">
            {/* Radio checked màu cam #9E3D00 */}
            <input
              type="radio"
              checked
              readOnly
              className="w-4 h-4 text-[#9E3D00] accent-[#9E3D00] cursor-pointer"
            />
            <div className="flex items-center gap-1.5 text-[#9E3D00]">
              <MapPin className="w-4 h-4 text-[#9E3D00] stroke-[2.2]" />
              <span className="text-xs sm:text-sm font-bold text-[#221A14]">
                Khuôn viên trường / Ký túc xá ĐHQG
              </span>
            </div>
          </div>

          <div className="relative">
            <select
              value={handoverStation}
              onChange={(e) => onHandoverStationChange(e.target.value)}
              className="w-full h-[44px] appearance-none bg-white border border-[#EFE6DC] rounded-xl px-3.5 text-xs sm:text-sm text-[#221A14] font-medium focus:outline-none focus:border-[#9E3D00] focus:ring-2 focus:ring-[#9E3D00]/10 cursor-pointer pr-10 transition-colors shadow-xs"
            >
              {CAMPUS_STATIONS.map((station) => (
                <option key={station} value={station}>
                  {station}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-[#756A63] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
};
