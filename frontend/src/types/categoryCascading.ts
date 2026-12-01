export interface CategoryNode {
  id: number | string;
  name: string;
  shortName?: string;
  icon?: string;
  badge?: string;
  isEco?: boolean;
  code?: string; // Mã học phần nếu có (IT003, MA001...)
  children?: CategoryNode[];
}

export interface SelectedCategoryPath {
  level1: CategoryNode | null;
  level2: CategoryNode | null;
  level3: CategoryNode | null;
}

export interface CategoryCascadingPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (selectedPath: SelectedCategoryPath) => void;
  initialPath?: SelectedCategoryPath | null;
  categoriesTree?: CategoryNode[];
  className?: string;
}
