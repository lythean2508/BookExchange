import { useState } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/feedback';
import { managementApi } from '../api/managementApi';
import { useCatalogOptions, useManagedCatalog, useManagementMutation } from '../hooks/useManagement';
import { CATALOG, catalogId, catalogName } from '../utils/catalog';
import type { CatalogResource, CatalogRow } from '../types/management';
import { PageControls, QueryFeedback } from '../components/ManagementFeedback';
import { CatalogEditor } from '../components/CatalogEditor';
import { CampusLocationEditor } from '../components/CampusLocationEditor';

export default function LiveAdminCatalog() {
  const [resource, setResource] = useState<CatalogResource>('universities'), [page, setPage] = useState(0);
  const [universityId, setUniversity] = useState<number | undefined>();
  const [editing, setEditing] = useState<number | null | undefined>();
  const [removing, setRemoving] = useState<CatalogRow | null>(null), [location, setLocation] = useState<number | null>(null);
  const query = useManagedCatalog(resource, page, universityId); const schools = useCatalogOptions('universities');
  const deletion = useManagementMutation((id: number) => managementApi.deleteCatalog(resource, id), 'Đã xóa mục chưa được sử dụng.');
  return <section className="space-y-5"><PageHeader eyebrow="DỮ LIỆU DANH MỤC" title="Trường, cơ sở và học phần" description="Cập nhật dữ liệu dùng khi đăng ký, đăng bài và chọn điểm hẹn." actions={<Button onClick={() => setEditing(null)}>Thêm {CATALOG[resource].title.toLowerCase()}</Button>} />
    <div className="flex flex-wrap gap-2" role="group" aria-label="Loại danh mục">{(Object.keys(CATALOG) as CatalogResource[]).map(key => <Button key={key} size="sm" variant={resource === key ? 'primary' : 'outline'} onClick={() => { setResource(key); setPage(0); setUniversity(undefined); }}>{CATALOG[key].title}</Button>)}</div>
    {(resource === 'campuses' || resource === 'subjects') && <label className="text-xs block max-w-md">Lọc theo trường<select className="ui-input mt-2" value={universityId || ''} onChange={e => { setUniversity(e.target.value ? Number(e.target.value) : undefined); setPage(0); }}><option value="">Tất cả trường</option>{schools.data?.map(row => <option key={row.universityId} value={row.universityId}>{row.universityName}</option>)}</select></label>}
    <QueryFeedback loading={query.isPending} error={query.isError} empty={query.data?.data.length === 0} onRetry={() => void query.refetch()} />
    {query.data && <div className="ui-panel overflow-x-auto"><table className="w-full text-sm text-left"><thead><tr className="border-b"><th className="p-3">ID / tên</th><th className="p-3">Thông tin</th><th className="p-3">Thao tác</th></tr></thead><tbody>{query.data.data.map(row => { const id = catalogId(resource, row); return <tr key={id} className="border-b border-[#EFE6DC]"><td className="p-3 font-semibold">#{id} · {catalogName(resource, row)}</td><td className="p-3 text-xs text-text-muted">{row.address || row.subjectCode || (row.parentId ? `Danh mục cha #${row.parentId}` : '—')}{resource !== 'universities' && row.universityId && <p>Trường #{row.universityId}</p>}</td><td className="p-3"><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => setEditing(id)}>Sửa #{id}</Button>{resource === 'campuses' && <Button size="sm" variant="outline" onClick={() => setLocation(id)}>Tọa độ #{id}</Button>}<Button size="sm" variant="ghost" onClick={() => setRemoving(row)}>Xóa #{id}</Button></div></td></tr>; })}</tbody></table><PageControls page={page} totalPages={query.data.meta.totalPages} pending={query.isFetching} onChange={setPage} /></div>}
    {editing !== undefined && <CatalogEditor key={`${resource}-${editing}`} resource={resource} id={editing} onClose={() => setEditing(undefined)} />}
    {location !== null && <CampusLocationEditor campusId={location} onClose={() => setLocation(null)} />}
    <ConfirmDialog isOpen={removing !== null} title="Xóa mục danh mục" message={`Xóa vĩnh viễn ${removing ? catalogName(resource, removing) : ''}? Hệ thống chỉ cho phép xóa khi mục chưa được sử dụng.`} isLoading={deletion.isPending} onClose={() => setRemoving(null)} onConfirm={async () => { if (!removing) return; try { await deletion.mutateAsync(catalogId(resource, removing)); setRemoving(null); } catch { /* Keep for retry. */ } }} />
  </section>;
}
