export interface SearchItemResult {
  item_id: number;
  title: string;
  trade_type: 'SELL' | 'GIVEAWAY' | 'EXCHANGE';
  price: number | null;
  original_price?: number | null; // Để hiển thị giá gạch ngang
  thumbnail_url: string;
  campus_name?: string;
  item_condition?: string;
}

export interface CampusSearchBarProps {
  placeholder?: string;
  initialQuery?: string;
  onSearch?: (query: string) => void;
  onSelectItem?: (item: SearchItemResult) => void;
  className?: string;
}
