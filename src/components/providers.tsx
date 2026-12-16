"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Check } from "lucide-react";

type ToastItem = {
  id: number;
  message: string;
};

const ToastContext = createContext<(message: string) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const push = useCallback((message: string) => {
    counter.current += 1;
    const id = counter.current;
    setToasts((current) => [...current, { id, message }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ToastContext.Provider value={push}>
        {children}
        <div
          className="pointer-events-none fixed right-4 bottom-4 z-[120] flex w-[min(360px,calc(100vw-32px))] flex-col gap-2"
          role="status"
          aria-live="polite"
        >
          <AnimatePresence initial={false}>
            {toasts.map((toast) => (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                className="glass-strong pointer-events-auto flex items-center gap-3 px-4 py-3 text-sm text-fog shadow-[0_16px_50px_rgba(0,0,0,0.45)]"
              >
                <span className="flex size-5 items-center justify-center bg-lime text-ink">
                  <Check className="size-3" strokeWidth={2.5} />
                </span>
                <span className="leading-5">{toast.message}</span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ToastContext.Provider>
    </MotionConfig>
  );
}
