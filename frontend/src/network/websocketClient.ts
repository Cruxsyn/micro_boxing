import { useGameStore } from '../stores/gameStore';
import { usePlayerStore } from '../stores/playerStore';
import { useNetworkStore } from '../stores/networkStore';

export type ServerMessage =
  | { type: 'connected'; player_id: string }
  | { type: 'match_found'; game_id: string; environment: string; opponent_id: string }
  | { type: 'game_state'; players: Array<any>; environment: string; winner: string | null }
  | { type: 'opponent_action'; action: string }
  | { type: 'error'; message: string }
  | { type: 'pong' };

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private lastPingTime: number = 0;

  constructor(url: string) {
    this.url = url;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.log('WebSocket connected');
          useNetworkStore.getState().setConnected(true);
          this.reconnectAttempts = 0;
          this.startPingInterval();
          resolve();
        };

        this.ws.onmessage = (event) => {
          this.handleMessage(event.data);
        };

        this.ws.onerror = (error) => {
          console.error('WebSocket error:', error);
          useNetworkStore.getState().setConnectionError('Connection error');
          reject(error);
        };

        this.ws.onclose = () => {
          console.log('WebSocket disconnected');
          useNetworkStore.getState().setConnected(false);
          this.stopPingInterval();
          this.attemptReconnect();
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  private handleMessage(data: string) {
    try {
      const message: ServerMessage = JSON.parse(data);

      switch (message.type) {
        case 'connected':
          usePlayerStore.getState().setLocalPlayerId(message.player_id);
          break;

        case 'match_found':
          useGameStore.getState().startGame(
            message.game_id,
            message.environment as any
          );
          break;

        case 'game_state':
          this.handleGameState(message);
          break;

        case 'opponent_action':
          // Handle opponent action (e.g., trigger animation)
          break;

        case 'error':
          console.error('Server error:', message.message);
          useNetworkStore.getState().setConnectionError(message.message);
          break;

        case 'pong':
          const latency = Date.now() - this.lastPingTime;
          useNetworkStore.getState().setLatency(latency);
          break;
      }
    } catch (error) {
      console.error('Error parsing message:', error);
    }
  }

  private handleGameState(message: { players: Array<any>; environment: string; winner: string | null }) {
    const { localPlayerId, setPlayers } = usePlayerStore.getState();
    
    if (!localPlayerId) return;

    const localPlayerData = message.players.find((p: any) => p.id === localPlayerId);
    const opponentData = message.players.find((p: any) => p.id !== localPlayerId);

    if (localPlayerData && opponentData) {
      const localPlayer = {
        id: localPlayerData.id,
        health: localPlayerData.health,
        stamina: localPlayerData.stamina,
        position: localPlayerData.position,
        rotation: localPlayerData.rotation,
        isBlocking: localPlayerData.is_blocking,
        isDodging: localPlayerData.is_dodging,
      };

      const opponent = {
        id: opponentData.id,
        health: opponentData.health,
        stamina: opponentData.stamina,
        position: opponentData.position,
        rotation: opponentData.rotation,
        isBlocking: opponentData.is_blocking,
        isDodging: opponentData.is_dodging,
      };

      setPlayers(localPlayer, opponent);

      // Check for winner
      if (message.winner) {
        useGameStore.getState().endGame(message.winner);
      }
    }
  }

  send(message: { type: string; [key: string]: any }) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      // Queue message for later
      useNetworkStore.getState().queueMessage(message);
    }
  }

  joinQueue() {
    this.send({ type: 'join_queue' });
    useGameStore.getState().setStatus('matchmaking');
  }

  sendAction(action: 'punch_left' | 'punch_right' | 'block' | 'dodge', data?: any) {
    this.send({
      type: 'action',
      action: {
        action,
        ...data,
      },
    });
  }

  sendPosition(position: { x: number; y: number; z: number }, rotation: { x: number; y: number; z: number }) {
    this.send({
      type: 'position',
      position,
      rotation,
    });
  }

  private startPingInterval() {
    this.pingInterval = setInterval(() => {
      this.lastPingTime = Date.now();
      this.send({ type: 'ping' });
    }, 5000); // Ping every 5 seconds
  }

  private stopPingInterval() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1); // Exponential backoff
      
      setTimeout(() => {
        console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
        this.connect().catch(() => {
          // Reconnection failed, will try again
        });
      }, delay);
    } else {
      useNetworkStore.getState().setConnectionError('Failed to reconnect. Please restart the app.');
    }
  }

  disconnect() {
    this.stopPingInterval();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    useNetworkStore.getState().setConnected(false);
  }
}

// Singleton instance
let wsClient: WebSocketClient | null = null;

export const getWebSocketClient = (url?: string): WebSocketClient => {
  if (!wsClient && url) {
    wsClient = new WebSocketClient(url);
  }
  if (!wsClient) {
    throw new Error('WebSocket client not initialized. Call with URL first.');
  }
  return wsClient;
};

