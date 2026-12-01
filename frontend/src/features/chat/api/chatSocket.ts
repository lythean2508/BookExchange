import { ENV } from '@/configs/env';
import { tokenStorage } from '@/utils/tokenStorage';

import { ChatWsEventPayload } from '../types';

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
          this.onEvent(parsed);
        } catch {
          // Bỏ qua frame không đúng JSON
        }
      };

      ws.onclose = () => {
        this.socket = null;
        if (this.shouldReconnect) {
          this.reconnectTimer = window.setTimeout(() => {
            this.connect();
          }, 4000);
        }
      };
    } catch {
      // Bỏ qua lỗi khởi tạo WS nếu backend chưa bật
    }
  }

  disconnect(): void {
    this.shouldReconnect = false;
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
