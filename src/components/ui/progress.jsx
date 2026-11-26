import { cn } from '../../lib/utils';

export function Progress({ value, max, className }) {
  const percent = max ? Math.min(100, Math.round((value / max) * 100)) : 0;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn('h-3 w-full overflow-hidden rounded-full bg-forest/10', className)}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-christmas via-gold to-forest transition-all duration-700"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
