/** Pure adapters at the Spring Boot / UI boundary. Never fabricate identity or catalogue IDs. */
export const apiBaseUrl = (value: string | undefined): string => {
  const base = (value?.trim() || '/api/v1').replace(/\/+$/, '');
  return base.endsWith('/api/v1') ? base : `${base}/api/v1`;
};
export const assetUrl = (value: string | undefined | null, apiBase: string, origin: string): string => {
  if (!value) return '/placeholder.svg';
  try {
    const url = new URL(value, new URL(apiBase, origin).origin);
    return ['http:', 'https:', 'blob:'].includes(url.protocol) ? url.href : '/placeholder.svg';
  } catch { return '/placeholder.svg'; }
};
export const privateImage = (value: string, apiBase: string, origin: string): boolean => {
  const url = new URL(value, origin);
  return url.origin === new URL(apiBase, origin).origin &&
    /^\/api\/v1\/(items\/\d+\/images\/\d+\/content|reports\/\d+\/images\/\d+|conversations\/\d+\/images\/[a-f0-9-]{36})$/.test(url.pathname);
};
export const adaptPayload = (value: unknown, apiBase: string, origin: string): unknown => {
  if (Array.isArray(value)) return value.map(item => adaptPayload(item, apiBase, origin));
  if (!value || typeof value !== 'object') return value;
  const data = value as Record<string, unknown>;
  const result = Object.fromEntries(Object.entries(data).map(([key, item]) => [key, adaptPayload(item, apiBase, origin)]));
  if ('imageId' in data && typeof data.url === 'string') {
    result.imageUrl = assetUrl(data.url, apiBase, origin);
    result.url = result.imageUrl;
  }
  if (typeof data.thumbnailUrl === 'string') result.thumbnailUrl=assetUrl(data.thumbnailUrl,apiBase,origin);
  if (typeof data.avatar === 'string' && data.avatar) result.avatar = assetUrl(data.avatar, apiBase, origin);
  if ('itemId' in data && 'tradeType' in data && 'description' in data) {
    result.type = data.tradeType;
    result.category = data.categoryName || '';
    result.courseCode = data.subjectCode || '';
    result.author = result.owner ? { ...(result.owner as object), universityShort: data.universityName || '' } : undefined;
  }
  return result;
};
export const itemQuery = (params: Record<string, unknown> = {}): Record<string, unknown> => {
  const sort = { price_asc: 'priceAsc', price_desc: 'priceDesc', priceAsc: 'priceAsc', priceDesc: 'priceDesc' } as Record<string,string>;
  return Object.fromEntries(Object.entries({
    q: params.q || params.query, tradeType: params.tradeType || params.type,
    categoryId: params.categoryId || (/^\d+$/.test(String(params.category || '')) ? Number(params.category) : undefined),
    subjectId: params.subjectId, subjectCode: params.subjectCode, authorId: params.authorId, universityId: params.universityId,
    campusId: params.campusId || (/^\d+$/.test(String(params.campus || '')) ? Number(params.campus) : undefined),
    minPrice: params.minPrice, maxPrice: params.maxPrice, minCondition: params.minCondition,
    sort: sort[String(params.sort)] || 'newest', page: params.page ?? 0, size: params.size ?? 20,
  }).filter(([,value]) => value !== undefined && value !== null && value !== ''));
};
export const validateImages = (files: File[], count = files.length): void => {
  if (count > 6) throw new Error('Chỉ được đính kèm tối đa 6 ảnh.');
  for (const file of files) {
    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size === 0 || file.size > 5*1024*1024)
      throw new Error('Mỗi ảnh phải là JPEG/PNG, không rỗng và tối đa 5 MB.');
  }
};
