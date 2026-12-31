import { Toast } from '@/hooks/useToasts';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

export default function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: number) => void }) {
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-24 sm:bottom-24 inset-x-0 z-[60] flex flex-col items-center gap-2 px-4 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl px-4 py-3 shadow-lifted border animate-fade-up max-w-sm w-full ${
            t.kind === 'success'
              ? 'bg-white dark:bg-night-700 border-slate-100 dark:border-white/10'
              : 'bg-red-50 dark:bg-red-500/15 border-red-200 dark:border-red-500/30'
          }`}
        >
          {t.kind === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-primary-600 dark:text-primary-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
          )}
          <p className={`text-sm font-medium flex-1 ${t.kind === 'success' ? 'text-slate-700 dark:text-slate-100' : 'text-red-700 dark:text-red-200'}`}>
            {t.message}
          </p>
          <button type="button" onClick={() => onDismiss(t.id)} aria-label="Dismiss" className="icon-btn !p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
