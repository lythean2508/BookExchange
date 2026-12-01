import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { CategoryMegaMenuProps, SubCategoryItem } from '@/types';
import { CategoryIcon } from '@/components/ui';

export const CategoryMegaMenu: React.FC<CategoryMegaMenuProps> = ({
  category,
  isOpen,
  onClose,
  onSelectItem,
  onViewAll,
  className = '',
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  // Đóng menu khi nhấn phím Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !category.groups || category.groups.length === 0) {
    return null;
  }

  const handleSubItemClick = (item: SubCategoryItem) => {
    onSelectItem?.(item, category);
    onClose();
  };

  const handleViewAllClick = () => {
    onViewAll?.(category);
    onClose();
  };

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={`Menu danh mục con ${category.name}`}
      className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50 w-[94vw] sm:w-[840px] max-w-[calc(100vw-32px)] bg-white rounded-2xl p-5 sm:p-6 border border-[#E6DACD]/60 shadow-[0_8px_24px_rgba(45,36,30,0.12)] font-body animate-in fade-in zoom-in-95 duration-150 ${className}`}
    >
      {/* 1. Header của Mega Menu */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E6DACD]/50">
        {/* Bên trái: Icon lớn + Tên danh mục cha đang chọn */}
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-lg bg-[#FDF3E1] text-[#D35400] flex items-center justify-center shrink-0">
            <CategoryIcon iconKey={category.icon} className="w-4.5 h-4.5" />
          </span>
          <h2 className="font-heading font-bold text-[17px] text-[#2D241E] tracking-tight">
            {category.name}
          </h2>
        </div>

        {/* Bên phải: Nút liên kết Xem tất cả */}
        <button
          type="button"
          onClick={handleViewAllClick}
          className="group flex items-center gap-1.5 text-[14px] font-medium text-[#D35400] hover:text-[#B94600] transition-colors cursor-pointer select-none"
        >
          <span>Xem tất cả {category.name}</span>
          <ArrowRight className="w-4 h-4 stroke-[2.2] group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* 2. Body: Lưới 3 cột đại diện cho các nhóm danh mục con cấp 1 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-5">
        {category.groups.map((group) => (
          <div key={group.id} className="flex flex-col">
            {/* Tiêu đề cột: Vạch màu đứng + Tên nhóm */}
            <div className="flex items-center gap-2 mb-3">
              <span
                className="w-1.5 h-4 rounded-full flex-shrink-0"
                style={{ backgroundColor: group.accentColor }}
                aria-hidden="true"
              />
              <h3 className="font-heading font-semibold text-[15px] text-[#2D241E] tracking-tight">
                {group.groupName}
              </h3>
            </div>

            {/* Danh sách các mục con cấp 2 */}
            <ul className="space-y-2.5">
              {group.items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSubItemClick(item)}
                    className="w-full text-left text-[13.5px] text-[#756A63] hover:text-[#D35400] hover:translate-x-1 transition-all duration-150 cursor-pointer flex items-center justify-between group py-0.5"
                  >
                    <span className="truncate pr-2 font-normal group-hover:font-medium">
                      {item.name}
                    </span>

                    {/* Badge hiển thị mã môn học nếu có */}
                    {item.code && (
                      <span className="flex-shrink-0 font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#FAF6F0] text-[#756A63] group-hover:bg-[#FDF3E1] group-hover:text-[#D35400] border border-[#E6DACD]/40 transition-colors">
                        {item.code}
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};
