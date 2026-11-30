import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  Award,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import { SERPAT_LOGO_URL } from '../types';

export type SerpatToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface SerpatToastInput {
  title: string;
  message?: string;
  badge?: string;
  variant?: SerpatToastVariant;
  durationMs?: number;
}

interface SerpatToastRecord extends SerpatToastInput {
  id: string;
  variant: SerpatToastVariant;
  durationMs: number;
}

interface SerpatToastContextValue {
  showToast: (toast: SerpatToastInput) => string;
  dismissToast: (id: string) => void;
}

const SerpatToastContext = createContext<SerpatToastContextValue | null>(null);

const VARIANT_STYLES: Record<
  SerpatToastVariant,
  {
    stripeBg: string;
    iconBg: string;
    iconColor: string;
    badgeBg: string;
    badgeText: string;
    progressBg: string;
    borderColor: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    stripeBg: 'bg-[#0B436E]',
    iconBg: 'bg-[#ECFDF5] border border-[#A7F3D0]',
    iconColor: 'text-[#198754]',
    badgeBg: 'bg-[#FAF6F0] border border-[#E5D7C3]',
    badgeText: 'text-[#8C6D46]',
    progressBg: 'bg-gradient-to-r from-[#0B436E] via-[#1A659E] to-[#198754]',
    borderColor: 'border-[#DCE7F0]',
    Icon: CheckCircle2,
  },
  info: {
    stripeBg: 'bg-[#1A659E]',
    iconBg: 'bg-[#EEF4F9] border border-[#DCE7F0]',
    iconColor: 'text-[#0B436E]',
    badgeBg: 'bg-[#EEF4F9] border border-[#DCE7F0]',
    badgeText: 'text-[#0B436E]',
    progressBg: 'bg-[#1A659E]',
    borderColor: 'border-[#DCE7F0]',
    Icon: Info,
  },
  warning: {
    stripeBg: 'bg-[#8C6D46]',
    iconBg: 'bg-[#FAF6F0] border border-[#D8C3A5]',
    iconColor: 'text-[#8C6D46]',
    badgeBg: 'bg-[#FAF6F0] border border-[#D8C3A5]',
    badgeText: 'text-[#8C6D46]',
    progressBg: 'bg-[#8C6D46]',
    borderColor: 'border-[#E5D7C3]',
    Icon: AlertTriangle,
  },
  error: {
    stripeBg: 'bg-[#B91C1C]',
    iconBg: 'bg-[#FDF2F2] border border-[#F5C2C2]',
    iconColor: 'text-[#B91C1C]',
    badgeBg: 'bg-[#FDF2F2] border border-[#F5C2C2]',
    badgeText: 'text-[#991B1B]',
    progressBg: 'bg-[#B91C1C]',
    borderColor: 'border-[#F5C2C2]',
    Icon: AlertCircle,
  },
};

export function SerpatToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<SerpatToastRecord[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (input: SerpatToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const variant: SerpatToastVariant = input.variant ?? 'success';
      const durationMs = Math.max(2200, input.durationMs ?? 4500);

      const record: SerpatToastRecord = {
        ...input,
        id,
        variant,
        durationMs,
      };

      setToasts((prev) => {
        const next = [record, ...prev];
        if (next.length > 4) {
          const removed = next.slice(4);
          for (const rem of removed) {
            const t = timersRef.current.get(rem.id);
            if (t !== undefined) {
              window.clearTimeout(t);
              timersRef.current.delete(rem.id);
            }
          }
          return next.slice(0, 4);
        }
        return next;
      });

      const timerId = window.setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, durationMs);
      timersRef.current.set(id, timerId);

      return id;
    },
    []
  );

  useEffect(() => {
    const map = timersRef.current;
    return () => {
      map.forEach((timerId) => window.clearTimeout(timerId));
      map.clear();
    };
  }, []);

  const value = useMemo(
    () => ({ showToast, dismissToast }),
    [showToast, dismissToast]
  );

  return (
    <SerpatToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions text"
        className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 w-[min(92vw,400px)] flex flex-col gap-2.5 pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const style = VARIANT_STYLES[toast.variant];
            const Icon = toast.badge?.toLowerCase().includes('incentivo')
              ? Award
              : style.Icon;

            return (
              <motion.div
                key={toast.id}
                layout
                role={toast.variant === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 32, scale: 0.96 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className={`pointer-events-auto relative rounded-2xl bg-white border ${style.borderColor} shadow-[0_16px_38px_rgba(11,67,110,0.18)] overflow-hidden`}
              >
                <div className="flex items-stretch">
                  <div className={`w-1.5 shrink-0 ${style.stripeBg}`} />

                  <div className="flex-1 p-3.5 sm:p-4">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl ${style.iconBg} ${style.iconColor} flex items-center justify-center shrink-0 mt-0.5`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>

                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <img
                              src={SERPAT_LOGO_URL}
                              alt="SerPAT"
                              referrerPolicy="no-referrer"
                              className="h-3.5 w-auto object-contain"
                            />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0B436E]">
                              SERPAT Bienestar
                            </span>
                            {toast.badge && (
                              <span
                                className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md ${style.badgeBg} ${style.badgeText}`}
                              >
                                {toast.badge}
                              </span>
                            )}
                          </div>

                          <p className="font-display text-sm font-bold text-[#0F2740] leading-snug">
                            {toast.title}
                          </p>

                          {toast.message && (
                            <p className="text-xs text-[#52677A] leading-relaxed">
                              {toast.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => dismissToast(toast.id)}
                        aria-label="Cerrar notificación"
                        className="w-7 h-7 rounded-lg text-[#52677A] hover:text-[#0F2740] hover:bg-[#EEF4F9] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Countdown bar aligned to SERPAT palette */}
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{
                    duration: toast.durationMs / 1000,
                    ease: 'linear',
                  }}
                  style={{ transformOrigin: 'left center' }}
                  className={`h-0.5 w-full ${style.progressBg}`}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </SerpatToastContext.Provider>
  );
}

export function useSerpatToast(): SerpatToastContextValue {
  const ctx = useContext(SerpatToastContext);
  if (!ctx) {
    throw new Error('useSerpatToast must be used within a SerpatToastProvider');
  }
  return ctx;
}
