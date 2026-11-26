import { useEffect, useRef, useState } from 'react';
import { Gift } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { WishlistCard } from './WishlistCard';

const UNWRAP_MS = 600;

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export function GiftWrap({ item, ownerName, imageUrl, open, onOpen, onWrap, canEdit, onEdit, onDelete }) {
  const [unwrapping, setUnwrapping] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function handleUnwrap() {
    setUnwrapping(true);
    timerRef.current = setTimeout(
      () => {
        setUnwrapping(false);
        onOpen(item.id);
      },
      prefersReducedMotion() ? 0 : UNWRAP_MS,
    );
  }

  if (open) {
    return (
      <div className="animate-fade-up space-y-2">
        <WishlistCard
          item={item}
          imageUrl={imageUrl}
          ownerName={ownerName}
          canEdit={canEdit}
          onEdit={onEdit}
          onDelete={onDelete}
        />
        <div className="flex justify-end">
          <Button size="sm" variant="ghost" onClick={() => onWrap(item.id)}>
            <Gift size={14} /> Wrap again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleUnwrap}
      disabled={unwrapping}
      aria-label={`Wrapped gift from ${ownerName}. Open it.`}
      className={cn(
        'group relative flex min-h-72 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl bg-christmas text-white shadow-[0_8px_30px_rgba(22,75,53,0.12)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(22,75,53,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2',
        unwrapping && 'gift-unwrap pointer-events-none',
      )}
      style={{
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0 12px, transparent 12px 24px)',
      }}
    >
      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 bg-gold" />
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-7 -translate-y-1/2 bg-gold" />
      <span aria-hidden="true" className="absolute left-1/2 top-[28%] flex -translate-x-1/2 -translate-y-1/2">
        <span className="h-9 w-11 -rotate-[35deg] rounded-[50%_50%_50%_0] border-[6px] border-gold" />
        <span className="h-9 w-11 rotate-[35deg] rounded-[50%_50%_0_50%] border-[6px] border-gold" />
      </span>
      <span className="relative z-10 mt-auto mb-6 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold backdrop-blur-sm transition group-hover:bg-white/25">
        Tap to open · {ownerName}
      </span>
    </button>
  );
}
