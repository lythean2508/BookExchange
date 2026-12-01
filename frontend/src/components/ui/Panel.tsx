import type { PanelProps } from '@/types/ui/primitives';
export function Panel({ children, className = '' }: PanelProps) {
  return <section className={`ui-panel ${className}`}>{children}</section>;
}
