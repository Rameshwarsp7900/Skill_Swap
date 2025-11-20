import { useEffect, useState, useCallback } from 'react';
import { initializeSocket, getSocket, disconnectSocket, isSocketConnected } from '../socket/client';
import { useToast } from '@/components/ui/Toast';

interface UseSocketConnectionOptions {
  url: string;
  token?: string;
  autoConnect?: boolean;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onReconnect?: () => void;
}

export function useSocketConnection({
  url,
  token,
  autoConnect = true,
  onConnect,
  onDisconnect,
  onReconnect,
}: UseSocketConnectionOptions) {
  const [isConnected, setIsConnected] = useState(false);
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [reconnectAttempt, setReconnectAttempt] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const toast = useToast();

  const connect = useCallback(() => {
    try {
      const socket = initializeSocket({
        url,
        auth: token ? { token } : undefined,
        onConnect: () => {
          setIsConnected(true);
          setIsReconnecting(false);
          setReconnectAttempt(0);
          setError(null);
          onConnect?.();
          
          if (reconnectAttempt > 0) {
            toast.success('Reconnected', 'Connection restored successfully');
          }
        },
        onDisconnect: () => {
          setIsConnected(false);
          onDisconnect?.();
          toast.warning('Disconnected', 'Connection lost. Attempting to reconnect...');
        },
        onReconnect: (attempt) => {
          setIsConnected(true);
          setIsReconnecting(false);
          setReconnectAttempt(0);
          onReconnect?.();
          toast.success('Reconnected', `Connection restored after ${attempt} attempts`);
        },
        onReconnectError: (err) => {
          setError(err);
          setIsReconnecting(true);
        },
        onReconnectFailed: () => {
          setIsReconnecting(false);
          setError(new Error('Reconnection failed'));
          toast.error(
            'Connection Failed',
            'Unable to reconnect. Please refresh the page.',
          );
        },
      });

      // Listen for reconnection attempts
      socket.on('reconnect_attempt', (attempt) => {
        setIsReconnecting(true);
        setReconnectAttempt(attempt);
      });

      setIsConnected(socket.connected);
    } catch (err) {
      setError(err as Error);
      toast.error('Connection Error', 'Failed to establish connection');
    }
  }, [url, token, onConnect, onDisconnect, onReconnect, reconnectAttempt, toast]);

  const disconnect = useCallback(() => {
    disconnectSocket();
    setIsConnected(false);
    setIsReconnecting(false);
    setReconnectAttempt(0);
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    setTimeout(() => {
      connect();
    }, 1000);
  }, [connect, disconnect]);

  // Auto-connect on mount
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect]); // Only run on mount/unmount

  // Check connection status periodically
  useEffect(() => {
    const interval = setInterval(() => {
      const connected = isSocketConnected();
      if (connected !== isConnected) {
        setIsConnected(connected);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isConnected]);

  return {
    isConnected,
    isReconnecting,
    reconnectAttempt,
    error,
    connect,
    disconnect,
    reconnect,
    socket: getSocket(),
  };
}

export default useSocketConnection;
