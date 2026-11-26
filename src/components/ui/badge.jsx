import { cn } from '../../lib/utils';

const TONES = {
  default: 'bg-forest/10 text-forest',
  green: 'bg-emerald-100 text-emerald-800',
  red: 'bg-christmas/10 text-christmas',
  gold: 'bg-gold/25 text-amber-900',
  muted: 'bg-forest/5 text-forest/70',
};

export function Badge({ tone = 'default', className, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
