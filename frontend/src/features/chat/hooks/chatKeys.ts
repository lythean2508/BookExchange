export const chatKeys = { all: ['chat'] as const, detail: (userId: number, id: number) => ['chat', 'conversation', userId, id] as const };
