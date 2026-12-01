import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ChevronRight } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { ProductBreadcrumbsProps } from '@/types';

export type { ProductBreadcrumbsProps };

export const ProductBreadcrumbs: React.FC<ProductBreadcrumbsProps> = ({
  categoryName = 'Sách & Giáo trình',
  subCategoryName = 'Công nghệ thông tin',
  title,
  className = '',
}) => {
  return (
    <nav
      aria-label="Đường dẫn điều hướng"
      className={`text-[13px] text-[#756A63] flex items-center gap-2 mb-6 flex-wrap font-body ${className}`}
    >
      <Link
        to={ROUTES.HOME}
        className="flex items-center gap-1 hover:text-[#D35400] transition-colors"
      >
        <Home className="w-3.5 h-3.5" />
        <span>Trang chủ</span>
      </Link>

      <ChevronRight className="w-3.5 h-3.5 text-[#B8ACA4] shrink-0" />

      <Link
        to={ROUTES.POSTS.LIST}
        className="hover:text-[#D35400] transition-colors"
      >
        {categoryName}
      </Link>

      <ChevronRight className="w-3.5 h-3.5 text-[#B8ACA4] shrink-0" />

      <Link
        to={ROUTES.POSTS.LIST}
        className="hover:text-[#D35400] transition-colors"
      >
        {subCategoryName}
      </Link>

      <ChevronRight className="w-3.5 h-3.5 text-[#B8ACA4] shrink-0" />

      <span className="text-[#2D241E] font-medium truncate max-w-[280px] sm:max-w-[420px]">
        {title}
      </span>
    </nav>
  );
};

export default ProductBreadcrumbs;
