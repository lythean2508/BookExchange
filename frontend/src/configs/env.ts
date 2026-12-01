import { apiBaseUrl } from '../api/contracts';
const base = apiBaseUrl(import.meta.env.VITE_API_BASE_URL);
const socket = new URL('/ws/chat', new URL(base, window.location.origin));
socket.protocol = socket.protocol === 'https:' ? 'wss:' : 'ws:';
export const ENV = {
 APP_NAME: import.meta.env.VITE_APP_NAME || 'UniPass',
 API_BASE_URL: base,
 WS_BASE_URL: import.meta.env.VITE_WS_BASE_URL || socket.href,
 USE_MOCK: import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true',
} as const;
