import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import type { Toast } from '@/hooks/useToasts';

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

const STYLES = {
  success: 'border-success-500/40 text-success-400',
  error: 'border-danger-500/40 text-danger-400',
  info: 'border-brand-500/40 text-brand-400',
};

export function ToastStack({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div className="fixed bottom-5 right-5 z-[200] flex flex-col gap-2 items-end pointer-events-none">
      {toasts.map((t) => {
        const Icon = ICONS[t.kind];
        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-2.5 card-surface !rounded-lg px-3.5 py-2.5 shadow-xl shadow-black/50 border ${STYLES[t.kind]} animate-slide-up`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="text-sm text-slate-200 light-theme:text-slate-700">{t.message}</span>
            <button
              onClick={() => dismiss(t.id)}
              className="text-slate-500 hover:text-slate-300 transition ml-1"
              aria-label="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
