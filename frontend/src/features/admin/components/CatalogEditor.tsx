import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { managementApi } from '../api/managementApi';
import { useCatalogDetail, useCatalogOptions, useManagementMutation } from '../hooks/useManagement';
import { CATALOG, catalogBody, catalogId, catalogName } from '../utils/catalog';
import type { CatalogEditorProps, CatalogFormProps, CatalogRow } from '../types/management';
import { QueryFeedback } from './ManagementFeedback';

export function CatalogEditor({ resource, id, onClose }: CatalogEditorProps) {
  const query = useCatalogDetail(resource, id);
  const [busy, setBusy] = useState(false);
  return <Modal isOpen onClose={() => { if (!busy) onClose(); }} title={`${id === null ? 'Thêm' : 'Sửa'} ${CATALOG[resource].title.toLowerCase()}`} maxWidth="lg">
    <div className="max-h-[65vh] overflow-y-auto">
      {id !== null && <QueryFeedback loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} />}
      {(id === null || query.data) && <CatalogForm key={`${resource}-${id}`} resource={resource} id={id} initial={query.data?.data} onClose={onClose} onBusyChange={setBusy} />}
    </div>
  </Modal>;
}

function CatalogForm({ resource, id, initial, onClose, onBusyChange }: CatalogFormProps) {
  const definition = CATALOG[resource];
  const [draft, setDraft] = useState<Record<string, string>>(() => Object.fromEntries(definition.fields.map(field => [field.key, String(initial?.[field.key] ?? '')])));
  const [error, setError] = useState('');
  const schools = useCatalogOptions('universities', resource === 'campuses' || resource === 'subjects');
  const categories = useCatalogOptions('categories', resource === 'categories');
  const mutation = useManagementMutation((body: CatalogRow) => id === null ? managementApi.createCatalog(resource, body) : managementApi.updateCatalog(resource, id, body), 'Đã lưu danh mục.');
  return <form className="space-y-4" onSubmit={async event => {
    event.preventDefault(); setError('');
    try { const body = catalogBody(resource, draft); onBusyChange(true); await mutation.mutateAsync(body); onClose(); } catch (failure) { setError((failure as Error).message || 'Không lưu được danh mục.'); } finally { onBusyChange(false); }
  }}>
    <fieldset disabled={mutation.isPending} className="space-y-4">
      {definition.fields.map(field => <label key={field.key} className="block text-xs font-semibold">{field.label}{field.required ? ' *' : ''}
        {field.relation ? <select required={field.required} className="ui-input mt-2" value={draft[field.key]} onChange={event => setDraft(old => ({ ...old, [field.key]: event.target.value }))}>
          <option value="">{field.required ? 'Chọn một mục' : 'Không có danh mục cha'}</option>
          {(field.relation === 'universities' ? schools.data : categories.data)?.filter(row => field.relation !== 'categories' || catalogId('categories', row) !== id).map(row => <option key={catalogId(field.relation!, row)} value={catalogId(field.relation!, row)}>{catalogName(field.relation!, row)} (#{catalogId(field.relation!, row)})</option>)}
        </select> : <input required={field.required} className="ui-input mt-2" value={draft[field.key]} maxLength={field.max} onChange={event => setDraft(old => ({ ...old, [field.key]: event.target.value }))} />}
      </label>)}
    </fieldset>
    {(schools.isError || categories.isError) && <p role="alert" className="text-sm text-red-700">Không tải được danh mục liên quan. <button type="button" className="underline" onClick={() => { if (schools.isError) void schools.refetch(); if (categories.isError) void categories.refetch(); }}>Tải lại</button></p>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <div className="flex justify-end gap-2"><Button variant="ghost" type="button" disabled={mutation.isPending} onClick={onClose}>Hủy</Button><Button type="submit" isLoading={mutation.isPending} disabled={schools.isFetching || categories.isFetching}>Lưu danh mục</Button></div>
  </form>;
}
