import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../utils/cn';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0 no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const icon =
          toast.variant === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          ) : toast.variant === 'error' ? (
            <XCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />
          ) : toast.variant === 'warning' ? (
            <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden="true" />
          ) : (
            <Info className="h-5 w-5 text-brand-primary" aria-hidden="true" />
          );

        const borderClass =
          toast.variant === 'success'
            ? 'border-emerald-200 border-l-4 border-l-emerald-600'
            : toast.variant === 'error'
            ? 'border-rose-200 border-l-4 border-l-rose-600'
            : toast.variant === 'warning'
            ? 'border-amber-200 border-l-4 border-l-amber-600'
            : 'border-slate-200 border-l-4 border-l-brand-primary';

        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'flex items-start gap-3 rounded-lg border bg-white p-3.5 shadow-elevated',
              borderClass
            )}
          >
            <div className="mt-0.5 shrink-0">{icon}</div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-slate-600">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors duration-150"
              aria-label="Tutup notifikasi"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
