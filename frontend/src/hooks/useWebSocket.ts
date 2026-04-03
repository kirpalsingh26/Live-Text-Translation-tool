import { useCallback, useEffect, useRef, useState } from "react";

interface StreamToken {
  type: "token" | "done" | "error";
  token?: string;
}

export function useWebSocket(): {
  streamText: string;
  connectAndStream: (payload: { text: string; src: string; tgt: string }) => void;
  isConnected: boolean;
} {
  const [streamText, setStreamText] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const intentionalCloseRef = useRef(false);
  const currentPayloadRef = useRef<{ text: string; src: string; tgt: string } | null>(null);
  const retriesRef = useRef(0);
  const maxRetries = 3;

  const connectAndStream = useCallback((payload: { text: string; src: string; tgt: string }): void => {
    // Don't connect for empty text
    if (!payload.text.trim()) {
      setStreamText("");
      return;
    }

    const wsUrl = import.meta.env.VITE_WS_URL ?? "ws://localhost:3001/api/stream";
    
    // Close existing connection intentionally
    if (wsRef.current) {
      intentionalCloseRef.current = true;
      wsRef.current.close();
    }
    
    currentPayloadRef.current = payload;
    intentionalCloseRef.current = false;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      retriesRef.current = 0;
      setStreamText("");
      ws.send(JSON.stringify({ type: "translate", ...payload }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data as string) as StreamToken;
        if (data.type === "token" && data.token) {
          setStreamText((prev) => prev + data.token);
        } else if (data.type === "done") {
          // Translation complete, close gracefully
          intentionalCloseRef.current = true;
          ws.close();
        }
      } catch {
        // Ignore parse errors
      }
    };

    ws.onerror = () => {
      setIsConnected(false);
    };

    ws.onclose = () => {
      setIsConnected(false);
      
      // Only retry if not intentionally closed and under max retries
      if (!intentionalCloseRef.current && retriesRef.current < maxRetries && currentPayloadRef.current?.text.trim()) {
        const retryDelay = Math.min(1000 * 2 ** retriesRef.current, 10000);
        retriesRef.current += 1;
        window.setTimeout(() => {
          if (currentPayloadRef.current) {
            connectAndStream(currentPayloadRef.current);
          }
        }, retryDelay);
      }
    };
  }, []);

  useEffect(() => {
    return () => {
      intentionalCloseRef.current = true;
      wsRef.current?.close();
    };
  }, []);

  return { streamText, connectAndStream, isConnected };
}
