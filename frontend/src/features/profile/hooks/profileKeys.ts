export const profileKeys = {
  all: ['profile'] as const,
  me: () => [...profileKeys.all, 'me'] as const,
  reputation: () => [...profileKeys.all, 'reputation'] as const,
  items: (params?: Record<string, unknown>) => [...profileKeys.all, 'items', params] as const,
};
