export const chatKeys = {
  all: ['chat'] as const,
  inbox: (userId: number) => ['chat', 'inbox', userId] as const,
  detail: (userId: number, id: number) => ['chat', 'conversation', userId, id] as const,
};
