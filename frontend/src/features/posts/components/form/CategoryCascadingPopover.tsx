import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, ChevronRight, Check, CheckCircle, X } from 'lucide-react';
import type {
  CategoryNode,
  CategoryCascadingPopoverProps,
} from '@/types';
import { CategoryIcon } from '@/components/ui';
import { mockCascadingCategories } from '@/mocks/data/ui/categoryCascadingData';
import { useClickOutside } from '@/hooks/useClickOutside';

export const CategoryCascadingPopover: React.FC<CategoryCascadingPopoverProps> = ({
  isOpen,
  onClose,
  onSelect,
  initialPath = null,
  categoriesTree = mockCascadingCategories,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Search query state
  const [searchQuery, setSearchQuery] = useState('');

  // Active path selections initialized directly from initialPath or categoriesTree
  const [selectedLevel1, setSelectedLevel1] = useState<CategoryNode | null>(() => {
    return initialPath?.level1 || (categoriesTree.length > 0 ? categoriesTree[0] : null);
  });
  const [selectedLevel2, setSelectedLevel2] = useState<CategoryNode | null>(() => {
    return initialPath?.level2 || (categoriesTree[0]?.children?.[0] || null);
  });
  const [selectedLevel3, setSelectedLevel3] = useState<CategoryNode | null>(() => {
    return initialPath?.level3 || null;
  });

  // Focus search input when open
  useEffect(() => {
    if (isOpen) {
      searchInputRef.current?.focus();
    }
  }, [isOpen]);

  // Click outside listener
  useClickOutside(containerRef, () => {
    if (isOpen) {
      onClose();
    }
  }, isOpen);

  // Escape key listener
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Level 2 children based on selected Level 1
  const level2Items = useMemo(() => {
    return selectedLevel1?.children || [];
  }, [selectedLevel1]);

  // Level 3 children based on selected Level 2
  const level3Items = useMemo(() => {
    return selectedLevel2?.children || [];
  }, [selectedLevel2]);

  // Fast Search index over all leaf nodes
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const results: {
      level1: CategoryNode;
      level2: CategoryNode;
      level3: CategoryNode;
    }[] = [];

    categoriesTree.forEach((root) => {
      root.children?.forEach((sub) => {
        sub.children?.forEach((leaf) => {
          const matchLeaf =
            leaf.name.toLowerCase().includes(q) ||
            (leaf.code && leaf.code.toLowerCase().includes(q));
          const matchSub = sub.name.toLowerCase().includes(q);
          const matchRoot = root.name.toLowerCase().includes(q);

          if (matchLeaf || matchSub || matchRoot) {
            results.push({
              level1: root,
              level2: sub,
              level3: leaf,
            });
          }
        });
      });
    });

    return results;
  }, [searchQuery, categoriesTree]);

  // Handlers for category clicks
  const handleSelectLevel1 = (node: CategoryNode) => {
    setSelectedLevel1(node);
    const firstSub = node.children?.[0] || null;
    setSelectedLevel2(firstSub);
    setSelectedLevel3(null);
  };

  const handleSelectLevel2 = (node: CategoryNode) => {
    setSelectedLevel2(node);
    setSelectedLevel3(null);
  };

  const handleSelectLevel3 = (node: CategoryNode) => {
    setSelectedLevel3(node);
  };

  const handleSelectSearchResult = (result: {
    level1: CategoryNode;
    level2: CategoryNode;
    level3: CategoryNode;
  }) => {
    setSelectedLevel1(result.level1);
    setSelectedLevel2(result.level2);
    setSelectedLevel3(result.level3);
    setSearchQuery('');
  };

  // Check if selection is ready to confirm
  const isSelectionComplete = useMemo(() => {
    if (!selectedLevel1) return false;
    // If level 1 has no children, level 1 itself is leaf
    if (!selectedLevel1.children || selectedLevel1.children.length === 0) return true;
    if (!selectedLevel2) return false;
    // If level 2 has no children, level 2 is leaf
    if (!selectedLevel2.children || selectedLevel2.children.length === 0) return true;
    return !!selectedLevel3;
  }, [selectedLevel1, selectedLevel2, selectedLevel3]);

  // Confirm selection
  const handleConfirm = () => {
    if (!isSelectionComplete) return;

    onSelect({
      level1: selectedLevel1,
      level2: selectedLevel2,
      level3: selectedLevel3,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="Chọn danh mục sản phẩm"
      style={{
        boxShadow: '0px 16px 40px rgba(45, 36, 30, 0.18)',
      }}
      className={`w-[672px] max-w-[92vw] h-[432px] bg-white border border-[#E6DACD] rounded-[12px] flex flex-col box-border overflow-hidden select-none z-50 animate-in fade-in-0 zoom-in-95 duration-150 ${className}`}
    >
      {/* ========================================================= */}
      {/* A. HEADER: Top Search Bar (~52px)                         */}
      {/* ========================================================= */}
      <div className="h-[52px] px-3.5 py-2.5 border-b border-[#EFE6DC] flex items-center justify-between gap-3 bg-white shrink-0">
        <div className="flex-1 h-[36px] bg-[#FAF6F0] border border-[#E6DACD] rounded-lg px-2.5 flex items-center gap-2 transition-colors focus-within:border-[#9E3D00] focus-within:bg-white">
          <Search className="w-4 h-4 text-[#756A63] shrink-0" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nhanh danh mục (vd: Giải tích, Cấu trúc dữ liệu, Casio)..."
            className="w-full bg-transparent text-[13px] text-[#2D241E] placeholder:text-[#756A63] focus:outline-none font-body"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="p-1 text-[#756A63] hover:text-[#2D241E] cursor-pointer"
              aria-label="Xóa tìm kiếm"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* ESC ĐÓNG Pill */}
        <button
          type="button"
          onClick={onClose}
          className="h-[24px] px-2 py-0.5 rounded-full bg-[#F3E9DD] hover:bg-[#EAE0D3] text-[10px] font-semibold text-[#756A63] uppercase tracking-wider shrink-0 transition-colors cursor-pointer flex items-center gap-1 active:scale-95"
          title="Nhấn phím ESC hoặc bấm để đóng"
        >
          <span>ESC ĐÓNG</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* B. BODY: 3 Columns hoặc Fast Search View (~324px)        */}
      {/* ========================================================= */}
      <div className="h-[324px] relative bg-white overflow-hidden">
        {searchQuery.trim().length > 0 ? (
          /* Search Results View */
          <div className="h-full overflow-y-auto p-3 space-y-1">
            {searchResults.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#756A63]">
                <Search className="w-8 h-8 stroke-[1.5] text-[#C8B8A6] mb-2" />
                <p className="text-[13px] font-medium text-[#2D241E]">
                  Không tìm thấy danh mục phù hợp với "{searchQuery}"
                </p>
                <p className="text-[12px] text-[#756A63] mt-1">
                  Vui lòng thử từ khóa khác hoặc duyệt danh mục 3 cột bên dưới.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-[#756A63] uppercase px-2 mb-2">
                  Kết quả tìm kiếm ({searchResults.length})
                </p>
                {searchResults.map((res) => (
                  <button
                    key={`${res.level1.id}-${res.level2.id}-${res.level3.id}`}
                    type="button"
                    onClick={() => handleSelectSearchResult(res)}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#FDF3E1] flex items-center justify-between text-xs transition-colors cursor-pointer group border border-transparent hover:border-[#9E3D00]/20"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-[13px] text-[#2D241E] group-hover:text-[#9E3D00]">
                        {res.level3.name}
                        {res.level3.code && (
                          <span className="ml-1.5 text-[11px] font-mono font-normal text-[#756A63] bg-[#F3E9DD] px-1.5 py-0.5 rounded">
                            {res.level3.code}
                          </span>
                        )}
                      </span>
                      <span className="text-[11px] text-[#756A63]">
                        {res.level1.name} &gt; {res.level2.name}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#756A63] group-hover:text-[#9E3D00] group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Cascading 3 Columns Grid */
          <div className="h-full grid grid-cols-3 divide-x divide-[#EFE6DC]">
            {/* ---------------- CỘT 1: Danh mục gốc (Cấp 1) ---------------- */}
            <div className="h-full overflow-y-auto py-2 px-1.5 space-y-0.5 scrollbar-thin">
              {categoriesTree.map((item) => {
                const isActive = selectedLevel1?.id === item.id;
                const isEco = item.isEco;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectLevel1(item)}
                    className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between text-left transition-colors cursor-pointer group ${
                      isActive
                        ? isEco
                          ? 'bg-[#EAF5EE] text-[#1E824C] font-semibold'
                          : 'bg-[#FDF3E1] text-[#9E3D00] font-semibold'
                        : isEco
                          ? 'text-[#1E824C] hover:bg-[#FAF6F0]'
                          : 'text-[#2D241E] hover:bg-[#FAF6F0]'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-1">
                      <CategoryIcon
                        iconKey={item.id}
                        className={`w-4 h-4 shrink-0 ${
                          isActive
                            ? isEco
                              ? 'text-[#1E824C]'
                              : 'text-[#9E3D00]'
                            : 'text-[#756A63]'
                        }`}
                      />
                      <span className="text-[13px] truncate font-body">
                        {item.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {item.badge && (
                        <span className="bg-[#1E824C] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full leading-tight">
                          {item.badge}
                        </span>
                      )}
                      <ChevronRight
                        className={`w-4 h-4 transition-colors ${
                          isActive
                            ? isEco
                              ? 'text-[#1E824C]'
                              : 'text-[#9E3D00]'
                            : 'text-[#756A63] group-hover:text-[#2D241E]'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ---------------- CỘT 2: Nhóm chuyên ngành (Cấp 2) ---------------- */}
            <div className="h-full overflow-y-auto py-2 px-1.5 space-y-0.5 scrollbar-thin">
              {level2Items.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center p-4 text-[12px] text-[#756A63]">
                  Chọn danh mục cấp 1 để xem phân loại
                </div>
              ) : (
                level2Items.map((item) => {
                  const isActive = selectedLevel2?.id === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectLevel2(item)}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between text-left transition-colors cursor-pointer group ${
                        isActive
                          ? 'bg-[#FDF3E1]/70 text-[#9E3D00] font-semibold'
                          : 'text-[#2D241E] hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <span className="text-[13px] truncate font-body pr-1">
                        {item.name}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive
                            ? 'text-[#9E3D00]'
                            : 'text-[#756A63] group-hover:text-[#2D241E]'
                        }`}
                      />
                    </button>
                  );
                })
              )}
            </div>

            {/* ---------------- CỘT 3: Môn học / Loại chi tiết (Cấp 3) ---------------- */}
            <div className="h-full overflow-y-auto py-2 px-1.5 space-y-1 scrollbar-thin">
              {level3Items.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center p-4 text-[12px] text-[#756A63]">
                  Chọn phân loại cấp 2 để xem sản phẩm chi tiết
                </div>
              ) : (
                level3Items.map((item) => {
                  const isSelected = selectedLevel3?.id === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectLevel3(item)}
                      className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border border-[#9E3D00] bg-[#FDF3E1] text-[#9E3D00] font-bold shadow-xs'
                          : 'border border-transparent text-[#2D241E] hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <div className="flex flex-col truncate pr-1">
                        <span className="text-[13px] truncate font-body">
                          {item.name}
                        </span>
                        {item.code && (
                          <span className="text-[10.5px] font-mono text-[#756A63]">
                            Mã: {item.code}
                          </span>
                        )}
                      </div>
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[#9E3D00] stroke-[2.5] shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================= */}
      {/* C. FOOTER: Breadcrumb & Nút Xác nhận (~56px)              */}
      {/* ========================================================= */}
      <div className="h-[56px] px-4 py-2.5 bg-[#FDF3E1] border-t border-[#EFE6DC] rounded-b-[12px] flex items-center justify-between gap-3 shrink-0">
        {/* Bên trái: Breadcrumb preview */}
        <div className="flex items-center gap-2 truncate flex-1 pr-2">
          <CheckCircle className="w-4 h-4 text-[#9E3D00] shrink-0" />
          <div className="text-[12px] truncate font-body">
            {selectedLevel1 ? (
              <span className="text-[#756A63]">
                Đang chọn:{' '}
                <strong className="text-[#2D241E] font-semibold">
                  {selectedLevel1.shortName || selectedLevel1.name}
                </strong>
                {selectedLevel2 && (
                  <>
                    {' > '}
                    <strong className="text-[#2D241E] font-semibold">
                      {selectedLevel2.shortName || selectedLevel2.name}
                    </strong>
                  </>
                )}
                {selectedLevel3 && (
                  <>
                    {' > '}
                    <strong className="text-[#9E3D00] font-bold">
                      {selectedLevel3.name}
                    </strong>
                  </>
                )}
              </span>
            ) : (
              <span className="text-[#756A63] italic">
                Vui lòng chọn danh mục phù hợp
              </span>
            )}
          </div>
        </div>

        {/* Bên phải: Nút Xác nhận chọn */}
        <button
          type="button"
          disabled={!isSelectionComplete}
          onClick={handleConfirm}
          className={`h-[36px] px-4 py-2 rounded-lg font-heading text-[13px] font-bold transition-all shrink-0 ${
            isSelectionComplete
              ? 'bg-[#9E3D00] hover:bg-[#853300] active:scale-98 text-white shadow-warm-xs cursor-pointer'
              : 'bg-[#C8B8A6] text-white/90 cursor-not-allowed opacity-60'
          }`}
        >
          Xác nhận chọn
        </button>
      </div>
    </div>
  );
};

export default CategoryCascadingPopover;
