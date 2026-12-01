import React from 'react';
import { Download, Search, X } from 'lucide-react';

import {
  AdminCampusScope,
  AdminUserFacultyFilter,
  AdminUserFilterBarProps,
  AdminUserStatusTab,
} from '../../types';

export const AdminUserFilterBar: React.FC<AdminUserFilterBarProps> = ({
  totalAccounts,
  filter,
  statusCounts,
  onStatusChange,
  onSearchChange,
  onCampusChange,
  onFacultyChange,
  onExportCsv,
  className = '',
}) => {
  return (
    <section className={`space-y-4 ${className}`}>
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#2D241E]">
              Quản lý người dùng sinh viên
            </h1>
            <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#EFE7DC] text-[#5C4E45] text-xs font-bold">
              {totalAccounts.toLocaleString('en-US')} tài khoản
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#756A63] mt-1">
            Danh sách sinh viên, trạng thái xác thực MSSV và kiểm soát uy tín giao dịch trong KTX.
          </p>
        </div>

        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF6F0] border border-[#EBE3D8] text-xs sm:text-sm font-bold text-[#2D241E] shadow-2xs transition-colors cursor-pointer self-start md:self-auto"
        >
          <Download className="w-4 h-4 text-[#756A63]" />
          Xuất danh sách SV
        </button>
      </div>

      {/* Filter & Search Bar Card */}
      <div className="bg-white rounded-2xl border border-[#EBE3D8] p-3.5 shadow-xs flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        {/* Status Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onStatusChange('ALL' as AdminUserStatusTab)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              filter.status === 'ALL'
                ? 'bg-[#8C3B0C] text-white shadow-xs'
                : 'bg-[#FAF6F0] text-[#5C4E45] hover:bg-[#EFE7DC]'
            }`}
          >
            Tất cả ({statusCounts.ALL.toLocaleString('en-US')})
          </button>

          <button
            type="button"
            onClick={() => onStatusChange('VERIFIED')}
            className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              filter.status === 'VERIFIED'
                ? 'bg-[#8C3B0C] text-white shadow-xs'
                : 'bg-white text-[#5C4E45] hover:bg-[#FAF6F0]'
            }`}
          >
            Đã xác thực .edu.vn ({statusCounts.VERIFIED.toLocaleString('en-US')})
          </button>

          <button
            type="button"
            onClick={() => onStatusChange('UNVERIFIED')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              filter.status === 'UNVERIFIED'
                ? 'bg-[#9E3D00] text-white border-[#9E3D00]'
                : 'bg-[#FDF5EC] text-[#9E3D00] border-[#F3D9BE] hover:bg-[#F9E7D2]'
            }`}
          >
            <span>Chưa xác thực email</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                filter.status === 'UNVERIFIED'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#F8E2C8] text-[#9E3D00]'
              }`}
            >
              {statusCounts.UNVERIFIED}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onStatusChange('SUSPENDED')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              filter.status === 'SUSPENDED'
                ? 'bg-[#C93022] text-white border-[#C93022]'
                : 'bg-[#FDF1F1] text-[#D93829] border-[#F5D0CD] hover:bg-[#FCE1DF]'
            }`}
          >
            <span>Bị tạm khóa / Vi phạm</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                filter.status === 'SUSPENDED'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#FAD9D6] text-[#D93829]'
              }`}
            >
              {statusCounts.SUSPENDED}
            </span>
          </button>
        </div>

        {/* Search + Campus + Faculty Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:flex-none sm:w-[235px]">
            <Search className="w-4 h-4 text-[#8C7A6B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filter.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm theo tên, MSSV, email .edu.vn..."
              className="w-full h-9 pl-9 pr-8 rounded-full bg-[#FAF6F0]/80 border border-[#EBE3D8] text-xs text-[#2D241E] placeholder:text-[#9C8D82] focus:outline-none focus:ring-2 focus:ring-[#D35400]/20 focus:border-[#D35400]"
            />
            {filter.search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C7A6B] hover:text-[#2D241E] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <label className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-white border border-[#EBE3D8] text-xs">
            <span className="text-[#756A63] font-medium">Khuôn viên:</span>
            <select
              value={filter.campus}
              onChange={(e) => onCampusChange(e.target.value as AdminCampusScope)}
              className="bg-transparent font-bold text-[#2D241E] focus:outline-none cursor-pointer"
            >
              <option value="ALL">Tất cả cơ sở / KTX</option>
              <option value="KTX_B">KTX Khu B</option>
              <option value="KTX_A">KTX Khu A</option>
              <option value="THU_DUC">Cơ sở Thủ Đức / Q.5</option>
            </select>
          </label>

          <label className="inline-flex items-center gap-1 h-9 px-3 rounded-xl bg-white border border-[#EBE3D8] text-xs">
            <span className="text-[#756A63] font-medium">Khoa / Ngành:</span>
            <select
              value={filter.faculty}
              onChange={(e) => onFacultyChange(e.target.value as AdminUserFacultyFilter)}
              className="bg-transparent font-bold text-[#2D241E] focus:outline-none cursor-pointer"
            >
              <option value="ALL">Tất cả</option>
              <option value="KTPM">Khoa KTPM</option>
              <option value="KHMT">Khoa KHMT</option>
              <option value="KTMT">Khoa KTMT</option>
              <option value="HTTT">Khoa HTTT</option>
              <option value="EXTERNAL">Tài khoản ngoài</option>
            </select>
          </label>
        </div>
      </div>
    </section>
  );
};
