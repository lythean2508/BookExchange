export const mapKeys = {
  all: ['maps'] as const,
  config: ['maps', 'config'] as const,
  campuses: ['maps', 'campuses'] as const,
  meetings: ['maps', 'meeting'] as const,
  meeting: (userId: number, requestId: number) => ['maps', 'meeting', userId, requestId] as const,
  search: (userId: number, q: string) => ['maps', 'search', userId, q] as const,
};
