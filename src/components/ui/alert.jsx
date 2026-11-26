import { cn } from '../../lib/utils';

const TONES = {
  error: 'border-christmas/30 bg-christmas/5 text-christmas',
  success: 'border-emerald-300 bg-emerald-50 text-emerald-800',
  info: 'border-gold/50 bg-gold/10 text-amber-900',
};

export function Alert({ tone = 'info', className, children }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('rounded-2xl border px-4 py-3 text-sm font-medium', TONES[tone], className)}
    >
      {children}
    </div>
  );
}
