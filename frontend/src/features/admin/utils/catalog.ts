import type { CatalogDefinition, CatalogResource, CatalogRow } from '../types/management.ts';
export const CATALOG: Record<CatalogResource, CatalogDefinition> = {
  universities: { title: 'Trường đại học', id: 'universityId', name: 'universityName', fields: [{ key: 'universityName', label: 'Tên trường', required: true, max: 150 }, { key: 'address', label: 'Địa chỉ', max: 255 }] },
  campuses: { title: 'Cơ sở', id: 'campusId', name: 'campusName', fields: [{ key: 'universityId', label: 'Trường đại học', required: true, relation: 'universities' }, { key: 'campusName', label: 'Tên cơ sở', required: true, max: 150 }, { key: 'address', label: 'Địa chỉ', required: true, max: 255 }] },
  subjects: { title: 'Môn học', id: 'subjectId', name: 'subjectName', fields: [{ key: 'universityId', label: 'Trường đại học', required: true, relation: 'universities' }, { key: 'subjectCode', label: 'Mã môn học', required: true, max: 30 }, { key: 'subjectName', label: 'Tên môn học', required: true, max: 150 }] },
  categories: { title: 'Danh mục', id: 'categoryId', name: 'categoryName', fields: [{ key: 'categoryName', label: 'Tên danh mục', required: true, max: 100 }, { key: 'parentId', label: 'Danh mục cha', relation: 'categories' }] },
};
export const catalogId = (resource: CatalogResource, row: CatalogRow): number => Number(row[CATALOG[resource].id]);
export const catalogName = (resource: CatalogResource, row: CatalogRow): string => String(row[CATALOG[resource].name] || '');
export const catalogBody = (resource: CatalogResource, draft: Record<string, string>): CatalogRow => {
  const result: Record<string, string | number | null> = {};
  for (const field of CATALOG[resource].fields) {
    const value = (draft[field.key] || '').trim();
    if (field.required && !value) throw new Error(`Vui lòng nhập ${field.label.toLowerCase()}.`);
    if (field.max && value.length > field.max) throw new Error(`${field.label} tối đa ${field.max} ký tự.`);
    if (field.relation && value) {
      if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1) throw new Error(`${field.label} không hợp lệ.`);
      result[field.key] = Number(value);
    } else result[field.key] = value || null;
  }
  return result as CatalogRow;
};
export const parseRecipients = (value: string): number[] | undefined => {
  if (!value.trim()) return undefined;
  const parts = value.split(/[\s,;]+/).filter(Boolean);
  if (parts.some(id => !/^\d+$/.test(id) || !Number.isSafeInteger(Number(id)) || Number(id) < 1)) throw new Error('ID người nhận phải là số nguyên dương, ngăn cách bằng dấu phẩy.');
  const ids = [...new Set(parts.map(Number))];
  if (ids.length > 1000) throw new Error('Tối đa 1000 người nhận mỗi lần gửi.');
  return ids;
};
