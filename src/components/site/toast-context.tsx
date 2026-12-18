"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type ToastItem = { id: number; message: string };

type ToastContextValue = {
  show: (message: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<number | null>(null);
  const exitRef = useRef<number | null>(null);

  const show = useCallback((message: string) => {
    const id = Date.now();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (exitRef.current) window.clearTimeout(exitRef.current);
    setToast({ id, message });
    setVisible(false);
    window.requestAnimationFrame(() => setVisible(true));
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
      exitRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === id ? null : current));
      }, 200);
    }, 2400);
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (exitRef.current) window.clearTimeout(exitRef.current);
    },
    [],
  );

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-20 right-5 z-50 flex items-center gap-2.5 rounded-full border border-primary/20 bg-primary px-4 py-2.5 font-label text-label-sm tracking-wide text-primary-on shadow-sheet transition-all duration-surface-enter ease-surface-enter lg:bottom-6 ${
            visible
              ? "translate-y-0 opacity-100"
              : "translate-y-2 opacity-0"
          }`}
        >
          <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
            check_circle
          </span>
          <span>{toast.message}</span>
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
}
