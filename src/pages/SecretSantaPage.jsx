import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Gift } from 'lucide-react';
import { useRoom } from '../hooks/useRoom';
import { useSecretSanta } from '../hooks/useSecretSanta';
import { getErrorMessage } from '../lib/errors';
import { LoadingScreen } from '../components/layout/LoadingScreen';
import { Alert } from '../components/ui/alert';
import { buttonVariants } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { NotMemberCard } from '../components/room/NotMemberCard';
import { PresentReveal, RecipientHeading } from '../components/secret-santa/SecretSantaReveal';
import { WishlistCard } from '../components/wishlist/WishlistCard';

export function SecretSantaPage() {
  const { roomId } = useParams();
  const { room, wishlists, imageUrls, loading: roomLoading, notMember, error: roomError } = useRoom(roomId);
  const { assignment, loading: assignmentLoading, error: assignmentError, markRevealed } = useSecretSanta(roomId);
  const [revealing, setRevealing] = useState(false);
  const [revealError, setRevealError] = useState(null);

  const backLink = (
    <Link to={`/room/${roomId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest/70 hover:text-forest">
      <ArrowLeft size={16} /> Back to the room
    </Link>
  );

  if (roomLoading || assignmentLoading) return <LoadingScreen message="Wrapping things up…" />;
  if (notMember) return <NotMemberCard />;
  if (roomError || assignmentError || !room) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Alert tone="error">{getErrorMessage(roomError || assignmentError, 'We could not load your assignment.')}</Alert>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
        {backLink}
        <Card className="p-8 text-center">
          <Gift size={40} className="mx-auto text-gold" strokeWidth={1.5} />
          <h1 className="mt-4 font-display text-2xl font-semibold text-forest">The draw hasn't happened yet</h1>
          <p className="mt-2 text-sm text-forest/70">
            Once the room is full, everyone has a wish, and the organizer starts the draw, your assignment will appear here.
          </p>
        </Card>
      </div>
    );
  }

  const isRevealed = Boolean(assignment.revealedAt);

  async function handleReveal() {
    setRevealing(true);
    setRevealError(null);
    try {
      await markRevealed();
    } catch (err) {
      setRevealError(getErrorMessage(err, 'We could not reveal your recipient. Please try again.'));
    } finally {
      setRevealing(false);
    }
  }

  const recipientItems = wishlists.filter((item) => item.participant_id === assignment.recipientId);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
      {backLink}

      {!isRevealed ? (
        <div className="py-8">
          <PresentReveal onReveal={handleReveal} revealing={revealing} error={revealError} />
        </div>
      ) : (
        <>
          <RecipientHeading
            recipientName={assignment.recipientName}
            budget={room.gift_budget}
            eventDate={room.event_date}
          />

          <section className="space-y-5">
            <h2 className="font-display text-2xl font-semibold text-forest">
              {assignment.recipientName}'s wishlist
            </h2>
            {recipientItems.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {recipientItems.map((item) => (
                  <WishlistCard
                    key={item.id}
                    item={item}
                    imageUrl={item.image_path ? imageUrls[item.image_path] : null}
                  />
                ))}
              </div>
            ) : (
              <p className="rounded-3xl border border-dashed border-forest/20 px-6 py-10 text-center text-sm text-forest/65">
                {assignment.recipientName} hasn't shared any wishes. Choose something you think they'll love!
              </p>
            )}
          </section>

          <div className="flex justify-center pb-6">
            <Link to={`/room/${roomId}`} className={buttonVariants({ variant: 'default', size: 'lg' })}>
              Return to the room
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
