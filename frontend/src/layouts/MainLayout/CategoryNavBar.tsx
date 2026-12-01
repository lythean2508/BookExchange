import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { CategoryNavBarProps, MainCategory } from '@/types';
import { CategoryIcon } from '@/components/ui';
import { mockMainCategories } from '@/mocks/data/ui';
import { CategoryMegaMenu } from './CategoryMegaMenu';

export const CategoryNavBar: React.FC<CategoryNavBarProps> = ({
  categories = mockMainCategories,
  activeCategoryId = '',
  onSelectCategory,
  onViewAllCategory,
  onSelectSubItem,
  className = '',
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    activeCategoryId || categories[0]?.id || ''
  );
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(null);
  const navContainerRef = useRef<HTMLDivElement>(null);

  // Đóng mega menu khi người dùng click ra bên ngoài thanh điều hướng
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setOpenCategoryId(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCategoryClick = (category: MainCategory) => {
    setSelectedCategoryId(category.id);
    onSelectCategory?.(category);

    if (category.hasDropdown) {
      // Toggle dropdown nếu đang mở, ngược lại mở dropdown của danh mục này
      setOpenCategoryId((prev) => (prev === category.id ? null : category.id));
    } else {
      // Danh mục không có dropdown (VD: Pass gấp 24h)
      setOpenCategoryId(null);
    }
  };

  const currentOpenCategory = categories.find((c) => c.id === openCategoryId);

  return (
    <div
      ref={navContainerRef}
      className={`relative w-full bg-surface-card border-b border-border-divider font-body ${className}`}
    >
      <div className="max-w-[1240px] h-[46px] mx-auto px-4 sm:px-8 flex items-center relative">
        <ul className="flex items-center gap-6 sm:gap-7 text-[13.5px] font-medium whitespace-nowrap overflow-x-auto no-scrollbar scroll-smooth h-full">
          {categories.map((category) => {
            const isMenuOpen = openCategoryId === category.id;
            const isSelected = selectedCategoryId === category.id;
            const isHighlighted = isMenuOpen || isSelected;

            return (
              <li key={category.id} className="h-full flex items-center">
                <button
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  aria-expanded={isMenuOpen}
                  aria-haspopup={category.hasDropdown}
                  className={`h-full px-1 flex items-center gap-1.5 transition-colors relative cursor-pointer select-none ${
                    isHighlighted
                      ? 'text-[#D35400] font-semibold'
                      : 'text-[#2D241E] hover:text-[#D35400]'
                  }`}
                >
                  {/* Icon danh mục */}
                  <CategoryIcon
                    iconKey={category.icon}
                    className={`w-4 h-4 shrink-0 ${
                      isHighlighted ? 'text-[#D35400]' : 'text-[#756A63]'
                    }`}
                  />

                  {/* Tên danh mục */}
                  <span>{category.name}</span>

                  {/* Icon Caret mũi tên: xoay 180 độ khi mở Mega Menu */}
                  {category.hasDropdown && (
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 stroke-[2.2] ${
                        isMenuOpen ? 'rotate-180 text-[#D35400]' : 'text-[#756A63]'
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  {/* Badge HOT nếu là chuyên mục đặc biệt */}
                  {category.isHot && (
                    <span className="px-1.5 py-0.2 rounded-pill bg-red-500 text-white text-[10px] font-bold tracking-wider uppercase animate-pulse">
                      HOT
                    </span>
                  )}

                  {/* Vạch gạch chân cam gạch ấm khi active */}
                  {isHighlighted && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D35400] rounded-pill" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Khung Mega Menu Popover thả xuống */}
        {currentOpenCategory && (
          <CategoryMegaMenu
            category={currentOpenCategory}
            isOpen={Boolean(currentOpenCategory)}
            onClose={() => setOpenCategoryId(null)}
            onSelectItem={onSelectSubItem}
            onViewAll={onViewAllCategory || onSelectCategory}
          />
        )}
      </div>
    </div>
  );
};
