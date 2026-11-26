import { ArrowLeft, Gift } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useRoom } from '../hooks/useRoom';
import { useSupabaseSession } from '../hooks/useSupabaseSession';
import { isRoomEditable } from '../lib/roomRules';
import { LoadingScreen } from '../components/layout/LoadingScreen';
import { Alert } from '../components/ui/alert';
import { buttonVariants } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { NotMemberCard } from '../components/room/NotMemberCard';
import { WishlistForm } from '../components/wishlist/WishlistForm';

export function WishlistPage() {
  const { roomId, itemId } = useParams();
  const navigate = useNavigate();
  const { session } = useSupabaseSession();
  const { room, participants, wishlists, imageUrls, loading, notMember, error } = useRoom(roomId);

  if (loading) return <LoadingScreen message="Loading your wishlist…" />;
  if (notMember) return <NotMemberCard />;
  if (error || !room) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Alert tone="error">We could not load this room. Please try again.</Alert>
      </div>
    );
  }

  const me = participants.find((p) => p.user_id === session.user.id);
  const item = itemId ? wishlists.find((w) => w.id === itemId) : null;
  const backLink = (
    <Link to={`/room/${roomId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest/70 hover:text-forest">
      <ArrowLeft size={16} /> Back to the room
    </Link>
  );

  if (!isRoomEditable(room.status)) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-10">
        {backLink}
        <Alert tone="info">Wishlists are locked for this room now, so nothing can be added or changed.</Alert>
      </div>
    );
  }

  if (itemId && (!item || item.participant_id !== me?.id)) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 px-4 py-10">
        {backLink}
        <Alert tone="error">That wish could not be found, or it doesn't belong to you.</Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {backLink}
      <Card className="animate-fade-up mt-5">
        <CardHeader className="p-8 pb-4">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-christmas">
            <Gift size={22} />
          </div>
          <CardTitle className="text-3xl">{item ? 'Edit your wish' : 'Add a wish'}</CardTitle>
          <CardDescription className="text-base">
            Give your gift a clear name and, if you like, a photo or link so your Secret Santa knows exactly what you'd love.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8 pt-4">
          <WishlistForm
            key={item?.id ?? 'new'}
            roomId={roomId}
            participantId={me.id}
            item={item}
            existingImageUrl={item?.image_path ? imageUrls[item.image_path] : null}
            onSaved={() => navigate(`/room/${roomId}`)}
            onCancel={() => navigate(`/room/${roomId}`)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
