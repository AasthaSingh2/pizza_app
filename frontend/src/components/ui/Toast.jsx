import { createContext, useContext, useMemo, useState } from 'react';

const ToastContext = createContext(null);

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const api = useMemo(
    () => ({
      push: ({ title, message, type = 'info', ttl = 3200 }) => {
        const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        setToasts((t) => [...t, { id, title, message, type }]);
        window.setTimeout(() => {
          setToasts((t) => t.filter((x) => x.id !== id));
        }, ttl);
      },
    }),
    []
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="fixed right-4 top-4 z-50 flex w-[360px] flex-col gap-3">
        {toasts.map((t) => {
          const accent =
            t.type === 'success'
              ? 'border-[#22C55E]/30 bg-[#22C55E]/10 text-[#166534]'
              : t.type === 'warning'
                ? 'border-[#F59E0B]/30 bg-[#F59E0B]/10 text-[#92400E]'
                : t.type === 'error'
                  ? 'border-red-400/30 bg-red-400/10 text-red-900'
                  : 'border-stone-200/70 bg-white/70 text-[#1A1A1A]';

          return (
            <div
              key={t.id}
              className={`rounded-2xl border px-4 py-3 shadow-lg backdrop-blur ${accent}`}
              role="status"
              aria-live="polite"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  {t.title ? (
                    <p className="text-sm font-extrabold">{t.title}</p>
                  ) : null}
                  {t.message ? (
                    <p className="mt-1 text-sm text-[#666666]">{t.message}</p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

