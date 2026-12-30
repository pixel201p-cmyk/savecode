import { useState, useCallback } from 'react';

export interface Toast {
  id: number;
  message: string;
  kind: 'success' | 'error' | 'info';
}

let nextId = 1;

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message: string, kind: Toast['kind'] = 'success') => {
      const id = nextId++;
      setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
      setTimeout(() => dismiss(id), 3200);
    },
    [dismiss],
  );

  return { toasts, push, dismiss };
}

export type PushToast = (message: string, kind?: Toast['kind']) => void;
