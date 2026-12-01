import React from 'react';
import {
  Backpack,
  BookOpen,
  Cpu,
  Edit3,
  FolderPlus,
  Laptop,
  Layers,
  Ruler,
  Sparkles,
} from 'lucide-react';

import { EmptyState } from '@/components/feedback/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';

import { AdminCategoryGroupTableProps, AdminCategoryIconKey } from '../../types';

const renderCategoryIcon = (key: AdminCategoryIconKey) => {
  switch (key) {
    case 'BOOKS':
      return <BookOpen className="w-4 h-4 text-[#9E3D00]" />;
    case 'DRAFTING':
      return <Ruler className="w-4 h-4 text-[#9E3D00]" />;
    case 'LAPTOP':
      return <Laptop className="w-4 h-4 text-[#9E3D00]" />;
    case 'ELECTRONICS':
      return <Cpu className="w-4 h-4 text-[#9E3D00]" />;
    case 'DORM':
      return <Backpack className="w-4 h-4 text-[#9E3D00]" />;
    default:
      return <Sparkles className="w-4 h-4 text-[#9E3D00]" />;
  }
};

export const AdminCategoryGroupTable: React.FC<AdminCategoryGroupTableProps> = ({
  items,
  isLoading,
  mutatingId,
  onEditCategory,
  onToggleStatus,
  onOpenCreateCategory,
  className = '',
}) => {
  if (isLoading) {
    return (
      <div className={`bg-white rounded-2xl border border-[#EBE3D8] p-5 space-y-3 ${className}`}>
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Chưa có nhóm danh mục phù hợp"
        description="Bạn có thể tạo nhóm đồ dùng mới để phân loại tin đăng trên sàn UniPass."
        actionText="+ Thêm danh mục mới"
        onAction={onOpenCreateCategory}
        className={className}
      />
    );
  }

  return (
    <div
      className={`bg-white rounded-2xl border border-[#EBE3D8] shadow-xs overflow-hidden ${className}`}
    >
      <div className="px-5 py-3.5 bg-[#FAF6F0]/70 border-b border-[#EBE3D8] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#5C4E45]">
          <Layers className="w-4 h-4 text-[#9E3D00]" />
          <span>Cây phân cấp nhóm đồ dùng &amp; thiết bị (Cấp 1 / Cấp 2)</span>
        </div>

        <button
          type="button"
          onClick={onOpenCreateCategory}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9E3D00] hover:underline cursor-pointer"
        >
          <FolderPlus className="w-3.5 h-3.5" />
          Thêm danh mục mới
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-collapse">
          <thead>
            <tr className="bg-[#FAF6F0]/45 border-b border-[#EBE3D8] text-left text-[11px] font-bold uppercase tracking-wider text-[#756A63]">
              <th className="py-3 pl-5 pr-3">TÊN DANH MỤC &amp; MÔ TẢ</th>
              <th className="py-3 px-3 w-[170px]">PHÂN CẤP</th>
              <th className="py-3 px-3 w-[195px]">QUY TẮC MÃ MÔN</th>
              <th className="py-3 px-3 w-[125px]">TIN ĐANG GẮN</th>
              <th className="py-3 px-3 w-[135px]">TRẠNG THÁI</th>
              <th className="py-3 pl-3 pr-5 text-right w-[180px]">HÀNH ĐỘNG</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F2EBE1]">
            {items.map((cat) => {
              const isHidden = cat.status === 'HIDDEN';
              const isBusy = mutatingId === cat.id;

              return (
                <tr key={cat.id} className="hover:bg-[#FAF6F0]/55 transition-colors">
                  {/* Category Name & Description */}
                  <td className="py-4 pl-5 pr-3 align-middle">
                    <div
                      className={`flex items-start gap-3 ${
                        cat.level === 2 ? 'pl-6 border-l-2 border-[#E6DACD] ml-2' : ''
                      }`}
                    >
                      <span className="w-9 h-9 rounded-xl bg-[#FDF5EC] border border-[#F3D9BE] flex items-center justify-center shrink-0">
                        {renderCategoryIcon(cat.iconKey)}
                      </span>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => onEditCategory(cat)}
                          className="text-left font-heading font-bold text-sm text-[#2D241E] hover:text-[#9E3D00] cursor-pointer"
                        >
                          {cat.name}
                        </button>
                        <p className="text-xs text-[#756A63] mt-0.5 line-clamp-1">
                          {cat.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Level */}
                  <td className="py-4 px-3 align-middle">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#FAF6F0] border border-[#EBE3D8] text-[11px] font-bold text-[#5C4E45]">
                      {cat.level === 1 ? 'Cấp 1 (Gốc)' : 'Cấp 2 (Nhóm con)'}
                    </span>
                    {cat.parentName && (
                      <p className="text-[11px] text-[#8C7A6B] mt-1 truncate">
                        Thuộc: {cat.parentName}
                      </p>
                    )}
                  </td>

                  {/* Require Course Code Rule */}
                  <td className="py-4 px-3 align-middle">
                    {cat.requireCourseCode ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#EAF7EF] text-[#1E824C] text-[11px] font-bold">
                        Bắt buộc Mã học phần
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#FAF6F0] text-[#756A63] text-[11px] font-medium">
                        Không bắt buộc
                      </span>
                    )}
                  </td>

                  {/* Posts Count */}
                  <td className="py-4 px-3 align-middle text-xs sm:text-sm font-bold text-[#9E3D00]">
                    {cat.postsCount} tin
                  </td>

                  {/* Status */}
                  <td className="py-4 px-3 align-middle">
                    {isHidden ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EFECE8] text-[#756A63] text-xs font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#9C8D82]" />
                        Tạm ẩn
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#EAF7EF] text-[#1E824C] text-xs font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#1E824C]" />
                        Đang áp dụng
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="py-4 pl-3 pr-5 align-middle">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEditCategory(cat)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#EFE5D8] border border-[#EBE3D8] text-xs font-bold text-[#2D241E] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Sửa
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onToggleStatus(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                          isHidden
                            ? 'bg-[#EAF7EF] hover:bg-[#D5EFE0] text-[#1E824C]'
                            : 'bg-white hover:bg-[#FDF1F1] border border-[#EBE3D8] text-[#756A63] hover:text-[#D93829]'
                        }`}
                      >
                        {isHidden ? 'Kích hoạt' : 'Tạm ẩn'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
