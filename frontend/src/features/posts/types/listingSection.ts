import type { BackendItem } from './catalog';

export interface ListingSectionProps {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  items: BackendItem[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onViewAll: () => void;
  onSelect: (item: BackendItem) => void;
}
