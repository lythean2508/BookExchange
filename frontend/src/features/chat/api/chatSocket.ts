import { ENV } from '@/configs/env';
import { tokenStorage } from '@/utils/tokenStorage';

import { ChatWsEventPayload } from '../types';

const HEARTBEAT_MS = 30_000;
const RECONNECT_MS = 4_000;

/**
 * WebSocket client cho `/ws/chat` theo đặc tả OpenAPI v1.4.0:
 * - Không gắn JWT vào URL
 * - Gửi frame JSON `{ type: 'AUTH', accessToken }` ngay khi onopen
 * - Nhận sự kiện push (`MESSAGE_CREATED`, `MESSAGES_READ`); gửi tin luôn qua REST API
 */
export class UniPassChatSocket {
  private socket: WebSocket | null = null;
  private onEvent: (event: ChatWsEventPayload) => void;
  private shouldReconnect = false;
  private reconnectTimer: number | null = null;
  private heartbeat: number | null = null;

  constructor(onEvent: (event: ChatWsEventPayload) => void) {
    this.onEvent = onEvent;
  }

  connect(): void {
    if (ENV.USE_MOCK || typeof window === 'undefined') return;

    const token = tokenStorage.getAccessToken();
    if (!token) return;

    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }

    this.shouldReconnect = true;
    try {
      const ws = new WebSocket(ENV.WS_BASE_URL);
      this.socket = ws;

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'AUTH',
            accessToken: token,
          })
        );
      };

      ws.onmessage = (msgEvent) => {
        try {
          const parsed = JSON.parse(String(msgEvent.data)) as ChatWsEventPayload;
          if (parsed.type === 'AUTHENTICATED' && this.heartbeat === null) {
            this.heartbeat = window.setInterval(() => {
              if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'PING' }));
            }, HEARTBEAT_MS);
          }
          this.onEvent(parsed);
        } catch {
          // Bỏ qua frame không đúng JSON
        }
      };

      ws.onclose = ({ code }) => {
        if (this.socket !== ws) return;
        this.socket = null;
        this.stopHeartbeat();
        if (this.shouldReconnect && code !== 1008) {
          this.reconnectTimer = window.setTimeout(() => {
            this.reconnectTimer = null;
            this.connect();
          }, RECONNECT_MS);
        }
      };
    } catch {
      // Bỏ qua lỗi khởi tạo WS nếu backend chưa bật
    }
  }

  private stopHeartbeat(): void {
    if (this.heartbeat !== null) {
      window.clearInterval(this.heartbeat);
      this.heartbeat = null;
    }
  }

  disconnect(): void {
    this.shouldReconnect = false;
    this.stopHeartbeat();
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}
