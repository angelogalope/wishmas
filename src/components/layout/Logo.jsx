import { Gift } from 'lucide-react';
import { cn } from '../../lib/utils';

export function Logo({ className, showText = true }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-christmas text-white shadow-sm">
        <Gift size={20} />
      </span>
      {showText && (
        <span className="font-display text-xl font-bold tracking-tight text-forest">Wishmas</span>
      )}
    </span>
  );
}
