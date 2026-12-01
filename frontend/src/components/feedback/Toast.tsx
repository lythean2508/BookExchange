import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastOptions {
  type?: ToastType;
  message: string;
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: string;
}

interface ToastContextType {
  showToast: (options: ToastOptions | string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

type ToastListener = (opts: ToastOptions) => void;
const listeners = new Set<ToastListener>();

/**
 * Helper gọi Toast mọi nơi ngoài React component (Interceptors, TanStack QueryCache, v.v.)
 */
export const toast = {
  success: (message: string, duration?: number) => {
    listeners.forEach((fn) => fn({ type: 'success', message, duration }));
  },
  error: (message: string, duration?: number) => {
    listeners.forEach((fn) => fn({ type: 'error', message, duration }));
  },
  info: (message: string, duration?: number) => {
    listeners.forEach((fn) => fn({ type: 'info', message, duration }));
  },
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((options: ToastOptions | string) => {
    const opts: ToastOptions = typeof options === 'string' ? { message: options } : options;
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastItem = {
      id,
      type: opts.type || 'info',
      message: opts.message,
      duration: opts.duration || 3500,
    };

    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, newToast.duration);
  }, []);

  useEffect(() => {
    const handler: ToastListener = (opts) => showToast(opts);
    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, [showToast]);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Toast Notification Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-warm-lg text-white text-sm font-medium transition-all animate-in fade-in slide-in-from-top-2 ${
              toast.type === 'success'
                ? 'bg-emerald-600'
                : toast.type === 'error'
                ? 'bg-rose-600'
                : 'bg-slate-900'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-100" />}
              {toast.type === 'error' && <AlertCircle className="w-5 h-5 shrink-0 text-rose-100" />}
              {toast.type === 'info' && <Info className="w-5 h-5 shrink-0 text-slate-300" />}
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-white/80" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
