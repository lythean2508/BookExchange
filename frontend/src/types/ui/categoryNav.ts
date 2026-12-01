export interface SubCategoryItem {
  id: string | number;
  name: string;
  code?: string; // Mã học phần: MA001, IT003, PH001...
  slug: string;
}

export interface SubCategoryGroup {
  id: string | number;
  groupName: string;
  accentColor: string; // Hex color cho vạch đứng (VD: '#D35400', '#1E824C', '#8E44AD')
  items: SubCategoryItem[];
}

export interface MainCategory {
  id: string;
  name: string;
  icon: string;
  slug: string;
  hasDropdown: boolean;
  isHot?: boolean;
  groups?: SubCategoryGroup[];
}

export interface CategoryMegaMenuProps {
  category: MainCategory;
  isOpen: boolean;
  onClose: () => void;
  onSelectItem?: (item: SubCategoryItem, category: MainCategory) => void;
  onViewAll?: (category: MainCategory) => void;
  className?: string;
}

export interface CategoryNavBarProps {
  categories?: MainCategory[];
  activeCategoryId?: string;
  onSelectCategory?: (category: MainCategory) => void;
  onViewAllCategory?: (category: MainCategory) => void;
  onSelectSubItem?: (item: SubCategoryItem, category: MainCategory) => void;
  className?: string;
}

export interface CategoryIconProps {
  iconKey?: string | number;
  className?: string;
}
