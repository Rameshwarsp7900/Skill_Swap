import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export interface SocketConfig {
  url: string;
  auth?: {
    token: string;
  };
  onConnect?: () => void;
  onDisconnect?: () => void;
  onReconnect?: (attempt: number) => void;
  onReconnectError?: (error: Error) => void;
  onReconnectFailed?: () => void;
}

export function initializeSocket(config: SocketConfig): Socket {
  if (socket?.connected) {
    return socket;
  }

  socket = io(config.url, {
    auth: config.auth,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000,
    autoConnect: true,
  });

  // Connection events
  socket.on('connect', () => {
    console.log('Socket connected:', socket?.id);
    config.onConnect?.();
  });

  socket.on('disconnect', (reason) => {
    console.log('Socket disconnected:', reason);
    config.onDisconnect?.();
  });

  socket.on('reconnect', (attempt) => {
    console.log('Socket reconnected after', attempt, 'attempts');
    config.onReconnect?.(attempt);
  });

  socket.on('reconnect_attempt', (attempt) => {
    console.log('Socket reconnection attempt:', attempt);
  });

  socket.on('reconnect_error', (error) => {
    console.error('Socket reconnection error:', error);
    config.onReconnectError?.(error);
  });

  socket.on('reconnect_failed', () => {
    console.error('Socket reconnection failed');
    config.onReconnectFailed?.();
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function isSocketConnected(): boolean {
  return socket?.connected || false;
}

// Emit event with retry logic
export async function emitWithRetry(
  event: string,
  data: any,
  maxRetries = 3
): Promise<void> {
  if (!socket) {
    throw new Error('Socket not initialized');
  }

  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      if (socket.connected) {
        socket.emit(event, data);
        return;
      }
      
      // Wait for connection
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('Connection timeout'));
        }, 5000);

        socket!.once('connect', () => {
          clearTimeout(timeout);
          resolve(true);
        });
      });
      
      socket.emit(event, data);
      return;
    } catch (error) {
      retries++;
      if (retries >= maxRetries) {
        throw error;
      }
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, retries) * 1000));
    }
  }
}

export default {
  initializeSocket,
  getSocket,
  disconnectSocket,
  isSocketConnected,
  emitWithRetry,
};
