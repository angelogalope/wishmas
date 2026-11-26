import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { buttonVariants } from '../ui/button';
import { Card } from '../ui/card';

export function NotMemberCard() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card className="space-y-4 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cream text-christmas">
          <Lock size={24} />
        </div>
        <h1 className="font-display text-2xl font-semibold text-forest">You're not in this room</h1>
        <p className="text-sm text-forest/70">
          Join with the room code your organizer shared to see the wishlist wall and take part.
        </p>
        <Link to="/join" className={buttonVariants({ variant: 'christmas' })}>
          Join with a room code
        </Link>
      </Card>
    </div>
  );
}
