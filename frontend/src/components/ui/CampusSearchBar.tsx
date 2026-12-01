import { ApiImage } from '@/components/ui/ApiImage';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, X, PackageOpen, ArrowRight, Repeat } from 'lucide-react';
import { SearchItemResult, CampusSearchBarProps } from '@/types';
import { useItemsQuery } from '@/features/posts/hooks';
import { useDebounce } from '@/hooks/useDebounce';
import { formatCurrency } from '@/utils/formatCurrency';

export const CampusSearchBar: React.FC<CampusSearchBarProps> = ({
  placeholder = 'Tìm giáo trình, máy tính, đồ KTX...',
  initialQuery = '',
  onSearch,
  onSelectItem,
  className = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const debouncedQuery=useDebounce(query,350);
  const {data:searchResult}=useItemsQuery({query:debouncedQuery,size:5});
  // Lọc sản phẩm theo từ khóa nhập vào (không phân biệt hoa/thường)
  const filteredItems = useMemo<SearchItemResult[]>(() => {
    const trimmedQuery = query.trim().toLowerCase();
    if (!trimmedQuery) {
      return searchResult?.data?.map(item=>({item_id:item.itemId,title:item.title,price:item.price??null,trade_type:(item.type==='SALE'?'SELL':item.type) as SearchItemResult['trade_type'],campus_name:item.campusName,item_condition:`Độ mới ${item.itemCondition}%`,thumbnail_url:item.images?.[0]?.imageUrl||'/placeholder.svg',original_price:null}))||[];
    }
    return (searchResult?.data?.map(item=>({item_id:item.itemId,title:item.title,price:item.price??null,trade_type:(item.type==='SALE'?'SELL':item.type) as SearchItemResult['trade_type'],campus_name:item.campusName,item_condition:`Độ mới ${item.itemCondition}%`,thumbnail_url:item.images?.[0]?.imageUrl||'/placeholder.svg',original_price:null}))||[]).filter((item) => {
      const matchTitle = item.title.toLowerCase().includes(trimmedQuery);
      const matchCampus = item.campus_name?.toLowerCase().includes(trimmedQuery);
      const matchCondition = item.item_condition?.toLowerCase().includes(trimmedQuery);
      return matchTitle || matchCampus || matchCondition;
    });
  }, [query,searchResult]);

  // Đóng dropdown khi click ra ngoài container
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Xử lý phím tắt (Escape để đóng popup, Enter để tìm kiếm)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      handleTriggerSearch();
    }
  };

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const handleTriggerSearch = () => {
    setIsOpen(false);
    if (onSearch) {
      onSearch(query.trim());
    }
  };

  const handleItemClick = (item: SearchItemResult) => {
    setIsOpen(false);
    if (onSelectItem) {
      onSelectItem(item);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative font-body ${className}`}
    >
      {/* A. Thanh tìm kiếm (Input Field) */}
      <div
        className={`w-full h-[44px] sm:h-[46px] bg-white rounded-xl border-[1.5px] border-[#D35400] flex items-center px-3.5 shadow-[0_2px_8px_rgba(45,36,30,0.06)] transition-all duration-200 ${
          isOpen ? 'ring-3 ring-[#D35400]/15 shadow-[0_4px_16px_rgba(211,84,0,0.18)]' : ''
        }`}
      >
        {/* Icon bên trái: Kính lúp xám nâu */}
        <Search
          className="w-4 h-4 sm:w-5 sm:h-5 text-[#756A63] flex-shrink-0 select-none"
          strokeWidth={2.2}
          aria-hidden="true"
        />

        {/* Ô nhập văn bản */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full h-full px-2.5 sm:px-3 bg-transparent text-[14px] font-medium text-[#2D241E] placeholder:text-[#9E928A] placeholder:font-normal focus:outline-none"
          aria-label="Thanh tìm kiếm đồ secondhand sinh viên"
          aria-expanded={isOpen}
        />

        {/* Cụm thao tác bên phải */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Nút X: Chỉ xuất hiện khi có nội dung */}
          {query.trim().length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Xóa nội dung tìm kiếm"
              className="p-1 rounded-full text-[#9E928A] hover:text-[#2D241E] hover:bg-[#FAF6F0] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2.2} />
            </button>
          )}

          {/* Đường ngăn cách mảnh nhẹ */}
          <div className="w-[1px] h-4 bg-[#E6DACD] mx-0.5" aria-hidden="true" />

          {/* Icon Kính lúp tìm kiếm phụ màu cam gạch #D35400 */}
          <button
            type="button"
            onClick={handleTriggerSearch}
            aria-label="Kích hoạt tìm kiếm"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#D35400] hover:bg-[#FDF3E1] active:scale-95 transition-all cursor-pointer"
          >
            <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.4]" />
          </button>
        </div>
      </div>

      {/* B. Khung Dropdown gợi ý (Live Search Results Popover) */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Gợi ý kết quả tìm kiếm tức thì"
          className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl p-4 sm:p-5 border border-[#E6DACD]/60 shadow-[0_8px_24px_rgba(45,36,30,0.12)] z-50 animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Tiêu đề nhóm */}
          <div className="flex items-center justify-between mb-3 px-1">
            <h3 className="font-heading font-semibold text-[15px] sm:text-[16px] text-[#2D241E]">
              {query.trim().length > 0 ? 'Gợi ý kết quả tìm kiếm' : 'Sản phẩm nổi bật'}
            </h3>
            {filteredItems.length > 0 && (
              <span className="text-[12px] font-medium text-[#756A63] bg-[#FAF6F0] px-2 py-0.5 rounded-full">
                {filteredItems.length} sản phẩm
              </span>
            )}
          </div>

          {/* Danh sách sản phẩm gợi ý */}
          {filteredItems.length > 0 ? (
            <div className="space-y-1 max-h-[360px] overflow-y-auto overscroll-contain pr-1">
              {filteredItems.map((item) => {
                return (
                  <button
                    key={item.item_id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className="w-full text-left p-2.5 rounded-xl flex items-center gap-3.5 transition-colors duration-150 hover:bg-[#FAF6F0] group cursor-pointer border border-transparent hover:border-[#E6DACD]/50"
                  >
                    {/* Ảnh Thumbnail 1:1 bo góc */}
                    <ApiImage
                      src={item.thumbnail_url}
                      alt={item.title}
                      className="w-12 h-12 sm:w-13 sm:h-13 rounded-lg object-cover flex-shrink-0 bg-[#FAF6F0] border border-[#E6DACD]/50"
                      loading="lazy"
                    />

                    {/* Nội dung bên phải ảnh */}
                    <div className="flex-1 min-w-0 flex flex-col justify-center gap-1">
                      {/* Dòng 1: Tên sản phẩm */}
                      <p className="font-medium text-[14px] text-[#2D241E] truncate group-hover:text-[#D35400] transition-colors">
                        {item.title}
                      </p>

                      {/* Dòng 2: Hiển thị giá & thông tin ưu đãi theo trade_type */}
                      <div className="flex flex-wrap items-center gap-2">
                        {item.trade_type === 'SELL' && (
                          <div className="flex items-baseline gap-2">
                            <span className="font-bold text-[14px] text-[#D35400]">
                              {formatCurrency(item.price ?? 0)}
                            </span>
                            {item.original_price && item.original_price > (item.price ?? 0) && (
                              <span className="text-[12px] text-[#9E928A] line-through">
                                {formatCurrency(item.original_price)}
                              </span>
                            )}
                          </div>
                        )}

                        {item.trade_type === 'GIVEAWAY' && (
                          <span className="font-bold text-[13px] text-[#1E824C] bg-[#E8F5E9] px-2 py-0.5 rounded-md">
                            0đ (Tặng 0đ)
                          </span>
                        )}

                        {item.trade_type === 'EXCHANGE' && (
                          <span className="font-medium text-[12px] text-[#1E824C] bg-[#E8F5E9] px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Repeat className="w-3.5 h-3.5 stroke-[2.2]" />
                            <span>Đổi đồ giáo trình / dụng cụ</span>
                          </span>
                        )}

                        {/* Thông tin phụ: Khuôn viên / Tình trạng */}
                        {item.campus_name && (
                          <span className="text-[12px] text-[#756A63] truncate hidden sm:inline">
                            • {item.campus_name}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Mũi tên điều hướng khi hover */}
                    <ArrowRight className="w-4 h-4 text-[#9E928A] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          ) : (
            /* Trạng thái rỗng khi không có kết quả khớp */
            <div className="py-8 px-4 text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[#9E928A] mb-3">
                <PackageOpen className="w-6 h-6 stroke-[1.8]" />
              </div>
              <p className="font-medium text-[14px] text-[#2D241E]">
                Không tìm thấy sản phẩm phù hợp với "{query}"
              </p>
              <p className="text-[12px] text-[#756A63] mt-1 max-w-[320px]">
                Bạn có thể thử tìm theo tên môn học (Giải tích, C++), mã môn (IT001) hoặc đồ dùng KTX.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
