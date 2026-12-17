import {
  ChatChannel,
  ChatMessage,
  DuelPlayerInfo,
  DuelRoomState,
  OnlinePlayerSummary,
} from '../types/game';

export type ServerEventHandler = (type: string, payload: any) => void;

class RealtimeClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<ServerEventHandler>();
  private latestInfo: DuelPlayerInfo | null = null;
  private isConnected = false;

  public connect(info: DuelPlayerInfo) {
    this.latestInfo = info;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      if (this.ws.readyState === WebSocket.OPEN) {
        this.send('player:update_info', { info });
      }
      return;
    }

    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${proto}//${window.location.host}/ws`;
    const ws = new WebSocket(url);
    this.ws = ws;

    ws.onopen = () => {
      this.isConnected = true;
      this.emitLocal('ws:status', { connected: true });
      if (this.latestInfo) {
        this.send('player:register', { info: this.latestInfo });
      }
    };

    ws.onmessage = (event) => {
      try {
        const parsed = JSON.parse(String(event.data));
        if (parsed?.type) {
          this.emitLocal(parsed.type, parsed.payload);
        }
      } catch {
        // ignore invalid json
      }
    };

    ws.onclose = () => {
      this.isConnected = false;
      this.ws = null;
      this.emitLocal('ws:status', { connected: false });
      if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
      this.reconnectTimer = setTimeout(() => {
        if (this.latestInfo) this.connect(this.latestInfo);
      }, 2200);
    };
  }

  public updatePlayerInfo(info: DuelPlayerInfo) {
    this.latestInfo = info;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.send('player:update_info', { info });
    } else {
      this.connect(info);
    }
  }

  public getConnected(): boolean {
    return this.isConnected;
  }

  public subscribe(handler: ServerEventHandler): () => void {
    this.listeners.add(handler);
    return () => {
      this.listeners.delete(handler);
    };
  }

  private emitLocal(type: string, payload: any) {
    this.listeners.forEach((fn) => fn(type, payload));
  }

  public send(type: string, payload: Record<string, any> = {}) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type, payload }));
    }
  }

  // Chat actions
  public sendChatMessage(
    text: string,
    channel: ChatChannel,
    replyTo?: ChatMessage['replyTo'],
    duelRoomId?: string
  ) {
    this.send('chat:send', { text, channel, replyTo, duelRoomId });
  }

  public reactToMessage(messageId: string, emoji: string) {
    this.send('chat:react', { messageId, emoji });
  }

  public sendTyping(isTyping: boolean) {
    this.send('chat:typing', { isTyping });
  }

  // Duel room actions
  public createDuelRoom() {
    this.send('duel:create_room');
  }

  public challengePlayerById(targetCode: string) {
    this.send('duel:challenge_id', { targetCode });
  }

  public joinDuelRoom(roomId: string) {
    this.send('duel:join_room', { roomId });
  }

  public joinQueue() {
    this.send('duel:queue_join');
  }

  public leaveQueue() {
    this.send('duel:queue_leave');
  }

  public toggleReady(ready: boolean) {
    this.send('duel:toggle_ready', { ready });
  }

  public leaveRoom() {
    this.send('duel:leave_room');
  }

  public sendPvpSync(payload: Record<string, any>) {
    this.send('duel:sync', payload);
  }

  public sendPvpFinish(payload: Record<string, any>) {
    this.send('duel:finish', payload);
  }
}

export const realtimeClient = new RealtimeClient();
export type { DuelRoomState, OnlinePlayerSummary };
