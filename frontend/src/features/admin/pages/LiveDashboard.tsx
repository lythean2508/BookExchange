import { useState } from 'react';
import { ArrowUpRight, BarChart3 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Panel } from '@/components/ui/Panel';
import { Skeleton } from '@/components/ui/Skeleton';
import { useLiveDashboard } from '../hooks/useLiveAdmin';
import { useSystemHealth } from '../hooks/useManagement';
import { Button } from '@/components/ui/Button';
import { AdminAnnouncementModal } from '../components/AdminAnnouncementModal';

export default function LiveDashboard() {
  const [days, setDays] = useState(7);
  const [announcement, setAnnouncement] = useState(false);
  const health = useSystemHealth();
  const query = useLiveDashboard(days);
  const data = query.data?.data;
  const metrics = data
    ? {
        'Bài đăng mới': data.newItems,
        'Bài chờ duyệt': data.pendingItems,
        'Báo cáo đang mở': data.openReports,
        'Bài bị báo cáo': data.reportedItems,
        'Đề xuất trao đổi': data.exchangeRequests,
        'Giao dịch hoàn tất': data.completedExchanges,
        'Thành viên mới': data.newMembers,
        'Bài tặng 0đ': data.giveawayItems,
      }
    : {};
  const largest = Math.max(
    1,
    ...(data?.topSubjects.map((s) => s.itemCount) || [])
  );
  return (
    <section>
      <PageHeader
        eyebrow="BẢNG ĐIỀU KHIỂN"
        title="Tổng quan hệ thống"
        description="Theo dõi hoạt động và những nội dung cần được xử lý trong cộng đồng."
        actions={
          <div className="flex flex-wrap gap-3"><Button size="sm" onClick={() => setAnnouncement(true)}>Gửi thông báo</Button><label className="text-xs text-text-muted flex items-center gap-3">
            Khoảng thời gian
            <select
              aria-label="Khoảng thời gian"
              value={days}
              className="ui-input !w-auto"
              onChange={(e) => setDays(Number(e.target.value))}
            >
              {[1, 7, 30].map((n) => (
                <option key={n} value={n}>
                  {n} ngày gần nhất
                </option>
              ))}
            </select>
          </label></div>
        }
      />
      <div className="ui-panel mb-5 flex flex-wrap items-center justify-between gap-3 text-xs"><p>Trạng thái backend / database: <strong>{health.isPending ? 'Đang kiểm tra...' : health.isError ? 'Chưa kết nối được' : health.data?.data.status}</strong></p><Button size="sm" variant="outline" isLoading={health.isFetching} onClick={() => void health.refetch()}>Kiểm tra kết nối</Button></div>
      {query.isError && (
        <div className="ui-empty ui-error mb-5">
          <p>Không tải được thống kê.</p>
          <button className="ui-text-link mt-3" onClick={() => query.refetch()}>
            Thử lại
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        {query.isLoading
          ? [1, 2, 3, 4, 5, 6].map((n) => (
              <Skeleton key={n} className="h-32 rounded-2xl" />
            ))
          : Object.entries(metrics).map(([name, count]) => (
              <article key={name} className="stat-card">
                <div className="flex items-center justify-between gap-2">
                  <h2>{name}</h2>
                  <ArrowUpRight size={16} className="text-[#B9AA96]" />
                </div>
                <strong>{Number(count).toLocaleString('vi-VN')}</strong>
              </article>
            ))}
      </div>
      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-5">
        <Panel>
          <h2 className="font-semibold text-base flex items-center gap-2">
            <BarChart3 size={18} className="text-brand-700" /> Bài đăng theo học
            phần
          </h2>
          <p className="text-xs text-text-muted mt-2">
            Các học phần có bài đăng trong khoảng thời gian đã chọn.
          </p>
          <ul className="mt-6 space-y-5">
            {data?.topSubjects.map((subject, index) => (
              <li key={`${subject.subjectCode}-${index}`}>
                <div className="flex justify-between gap-3 text-xs mb-2">
                  <span>
                    <strong>{subject.subjectCode}</strong> ·{' '}
                    {subject.subjectName}
                  </span>
                  <span className="shrink-0 text-text-muted">
                    {subject.itemCount} bài
                  </span>
                </div>
                <div className="h-2 rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#789274]"
                    style={{ width: `${(subject.itemCount / largest) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          {data?.topSubjects.length === 0 && (
            <p className="ui-empty mt-5">Chưa có dữ liệu học phần.</p>
          )}
        </Panel>
        <Panel className="!bg-[#EDF2E8]">
          <p className="ui-eyebrow !text-[#49604A]">KẾT NỐI ĐƯỢC HOÀN TẤT</p>
          <h2 className="font-semibold text-base">Tỷ lệ giao dịch hoàn tất</h2>
          <strong className="block text-5xl font-heading text-[#34624B] mt-7 tracking-tight">
            {data ? `${data.exchangeSuccessRate.toFixed(1)}%` : '—'}
          </strong>
          <p className="text-xs leading-7 text-[#586A57] mt-4">
            Tính từ số giao dịch đã được cả hai bên xác nhận hoàn tất so với
            tổng đề xuất trong khoảng thời gian đã chọn.
          </p>
        </Panel>
      </div>
      <Panel className="mt-5"><h2 className="font-semibold">Hoạt động bài đăng theo ngày</h2><p className="text-xs text-text-muted mt-2">Tỷ lệ bài tặng: {Number(data?.giveawayShare ?? 0).toFixed(1)}% trong {days} ngày.</p>
        {data?.dailyItems.length ? <div className="mt-5 space-y-3">{data.dailyItems.map(row => <div key={row.day} className="grid grid-cols-[100px_1fr_40px] items-center gap-3 text-xs"><time>{row.day.slice(0, 10)}</time><div className="h-3 rounded-full bg-[#F3E9DD]"><div className="h-full rounded-full bg-[#D35400]" style={{ width: `${Math.max(2, row.count / Math.max(1, ...data.dailyItems.map(day => day.count)) * 100)}%` }} /></div><span>{row.count}</span></div>)}</div> : <p className="ui-empty mt-3">Chưa có bài đăng trong khoảng thời gian này.</p>}
      </Panel>
      <AdminAnnouncementModal isOpen={announcement} onClose={() => setAnnouncement(false)} />
    </section>
  );
}
