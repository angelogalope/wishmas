import { CalendarDays, Gift, Wallet } from 'lucide-react';
import { formatEventDate } from '../../lib/utils';
import { Button } from '../ui/button';
import { Card } from '../ui/card';

export function PresentReveal({ onReveal, revealing, error }) {
  return (
    <Card className="animate-fade-up mx-auto max-w-lg overflow-hidden p-10 text-center">
      <div className="mx-auto mb-6 flex h-40 w-40 items-center justify-center">
        <Gift size={128} strokeWidth={1.25} className="animate-present text-christmas drop-shadow-lg" />
      </div>
      <h1 className="font-display text-3xl font-bold text-forest">Ho ho ho!</h1>
      <p className="mt-3 text-lg text-forest/80">Your Secret Santa assignment is ready!</p>
      <p className="mt-2 text-sm text-forest/60">Only you can see who you are gifting. Keep it a surprise.</p>
      {error && <p className="mt-4 text-sm font-medium text-christmas">{error}</p>}
      <Button variant="christmas" size="lg" className="mt-8" onClick={onReveal} disabled={revealing}>
        <Gift size={18} /> {revealing ? 'Unwrapping…' : 'Reveal my recipient'}
      </Button>
    </Card>
  );
}

export function RecipientHeading({ recipientName, budget, eventDate }) {
  return (
    <div className="animate-fade-up space-y-4 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.25em] text-christmas">You're giving a gift to...</p>
      <h1 className="break-words font-display text-4xl font-bold text-forest sm:text-6xl">
        {recipientName.toUpperCase()}!
      </h1>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-forest/75">
        {budget && (
          <span className="inline-flex items-center gap-1.5">
            <Wallet size={16} /> Budget: {budget}
          </span>
        )}
        {eventDate && (
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays size={16} /> {formatEventDate(eventDate)}
          </span>
        )}
      </div>
    </div>
  );
}
