import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Sparkles } from 'lucide-react';
import { useRoom } from '../hooks/useRoom';
import { useSupabaseSession } from '../hooks/useSupabaseSession';
import { getErrorMessage } from '../lib/errors';
import { isRoomEditable } from '../lib/roomRules';
import { deleteWishlistItem } from '../services/wishlistService';
import { LoadingScreen } from '../components/layout/LoadingScreen';
import { Alert } from '../components/ui/alert';
import { Button, buttonVariants } from '../components/ui/button';
import { Dialog } from '../components/ui/dialog';
import { NotMemberCard } from '../components/room/NotMemberCard';
import { WallDecorations } from '../components/wall/WallDecorations';
import { WishlistWall } from '../components/wishlist/WishlistWall';

export function WishWallPage() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { session } = useSupabaseSession();
  const { room, participants, wishlists, imageUrls, loading, notMember, error, reload } = useRoom(roomId);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState(null);

  if (loading) return <LoadingScreen message="Hanging the wishes…" />;
  if (notMember) return <NotMemberCard />;
  if (error || !room) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Alert tone="error">{getErrorMessage(error, 'We could not load the wish wall.')}</Alert>
      </div>
    );
  }

  const me = participants.find((p) => p.user_id === session.user.id);
  const editable = isRoomEditable(room.status);

  async function confirmDelete() {
    setDeleting(true);
    setActionError(null);
    try {
      await deleteWishlistItem(deleteTarget);
      setDeleteTarget(null);
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err, 'We could not delete that wish.'));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={`/room/${room.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest/70 hover:text-forest">
          <ArrowLeft size={16} /> Back to the room
        </Link>
        {me && editable && (
          <Link to={`/room/${room.id}/wishlist/new`} className={buttonVariants({ variant: 'christmas' })}>
            <Plus size={16} /> Add a wish
          </Link>
        )}
      </div>

      {actionError && <Alert tone="error">{actionError}</Alert>}

      <div className="relative overflow-hidden rounded-[2rem] border-[14px] border-[#8b5a2b] bg-[#1d5a41] shadow-2xl bg-[repeating-linear-gradient(45deg,rgba(217,182,111,0.08)_0_2px,transparent_2px_22px)]">
        <WallDecorations />

        <div className="relative px-4 pb-16 pt-28 sm:px-8">
          <div className="absolute left-1/2 top-16 z-10 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-1.5 font-display text-sm font-bold uppercase tracking-[0.2em] text-forest shadow-lg">
            <Sparkles size={14} /> The Wish Wall
          </div>

          <div className="rounded-3xl bg-cream/95 p-5 shadow-inner sm:p-8">
            <WishlistWall
              roomId={room.id}
              participants={participants}
              wishlists={wishlists}
              imageUrls={imageUrls}
              currentParticipantId={me?.id}
              canEdit={Boolean(me) && editable}
              onEdit={(item) => navigate(`/room/${room.id}/wishlist/${item.id}/edit`)}
              onDelete={(item) => setDeleteTarget(item)}
            />
          </div>
        </div>
      </div>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete this wish?"
        description={deleteTarget ? `"${deleteTarget.item_name}" and its photo will be removed from the wall.` : ''}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={deleting}>
              Keep it
            </Button>
            <Button variant="christmas" onClick={confirmDelete} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Delete wish'}
            </Button>
          </>
        }
      />
    </div>
  );
}
