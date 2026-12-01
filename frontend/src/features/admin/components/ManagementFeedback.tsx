import { Button } from '@/components/ui/Button';
import type { PageControlsProps, QueryFeedbackProps } from '../types/management';

export function QueryFeedback({ loading, error, empty, onRetry }: QueryFeedbackProps) {
  if (loading) return <p role="status" className="ui-panel">Đang tải dữ liệu…</p>;
  if (error) return <div role="alert" className="ui-empty ui-error"><p>Không tải được dữ liệu.</p><Button type="button" variant="outline" size="sm" onClick={onRetry}>Thử lại</Button></div>;
  if (empty) return <p className="ui-empty">Không có dữ liệu phù hợp.</p>;
  return null;
}
export function PageControls({ page, totalPages, pending, onChange }: PageControlsProps) {
  return <div className="flex flex-wrap items-center justify-end gap-3 text-xs mt-5">
    <Button type="button" size="sm" variant="outline" disabled={pending || page === 0} onClick={() => onChange(page - 1)}>Trang trước</Button>
    <span>Trang {page + 1} / {Math.max(1, totalPages)}</span>
    <Button type="button" size="sm" variant="outline" disabled={pending || page + 1 >= totalPages} onClick={() => onChange(page + 1)}>Trang sau</Button>
  </div>;
}
