import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Gift, Plus, Settings } from 'lucide-react';
import { useRoom } from '../hooks/useRoom';
import { useSupabaseSession } from '../hooks/useSupabaseSession';
import { getErrorMessage } from '../lib/errors';
import { getRoomSummary, isRoomEditable } from '../lib/roomRules';
import { ROOM_STATUS } from '../types/room';
import { Alert } from '../components/ui/alert';
import { buttonVariants } from '../components/ui/button';
import { LoadingScreen } from '../components/layout/LoadingScreen';
import { NotMemberCard } from '../components/room/NotMemberCard';
import { ParticipantProgress } from '../components/room/ParticipantProgress';
import { RoomHeader } from '../components/room/RoomHeader';
import { ParticipantList } from '../components/participants/ParticipantList';

export function RoomLobbyPage() {
  const { roomId } = useParams();
  const { session } = useSupabaseSession();
  const { room, participants, wishlists, loading, notMember, error } = useRoom(roomId);

  if (loading) return <LoadingScreen message="Opening the room…" />;
  if (notMember) return <NotMemberCard />;
  if (error || !room) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Alert tone="error">{getErrorMessage(error, 'We could not load this room.')}</Alert>
      </div>
    );
  }

  const userId = session.user.id;
  const me = participants.find((p) => p.user_id === userId);
  const isOrganizer = room.organizer_id === userId;
  const summary = getRoomSummary(room, participants, wishlists);
  const editable = isRoomEditable(room.status);
  const guestsWithWishes = summary.participantsWithWishes.size;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
      <RoomHeader room={room} summary={summary} isOrganizer={isOrganizer} />

      <div className="flex flex-wrap gap-3">
        {me && editable && (
          <Link to={`/room/${room.id}/wishlist/new`} className={buttonVariants({ variant: 'christmas' })}>
            <Plus size={16} /> Add a wish
          </Link>
        )}
        {me && room.status === ROOM_STATUS.DRAW_COMPLETED && (
          <Link to={`/room/${room.id}/secret-santa`} className={buttonVariants({ variant: 'gold' })}>
            <Gift size={16} /> Reveal my Secret Santa
          </Link>
        )}
        {isOrganizer && (
          <Link to={`/room/${room.id}/organizer`} className={buttonVariants({ variant: 'outline' })}>
            <Settings size={16} /> Organizer dashboard
          </Link>
        )}
      </div>

      {room.instructions && (
        <Alert tone="info">
          <span className="font-semibold">Gift exchange instructions: </span>
          <span className="whitespace-pre-line font-normal">{room.instructions}</span>
        </Alert>
      )}

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <ParticipantProgress summary={summary} />
          <ParticipantList
            room={room}
            participants={participants}
            wishlists={wishlists}
            currentParticipantId={me?.id}
          />
        </aside>

        <section className="min-w-0">
          <div className="relative overflow-hidden rounded-[2rem] bg-forest p-8 text-white shadow-xl sm:p-10">
            <div aria-hidden="true" className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-gold/20 blur-2xl" />
            <div aria-hidden="true" className="absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-christmas/30 blur-2xl" />
            <div className="relative space-y-5">
              <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-gold">
                <Gift size={28} />
              </span>
              <div>
                <h2 className="font-display text-3xl font-bold">Step into the wish wall</h2>
                <p className="mt-2 max-w-md text-white/80">
                  {wishlists.length === 0
                    ? 'No wishes have been hung yet. Be the first to add one.'
                    : `${wishlists.length} ${wishlists.length === 1 ? 'wish' : 'wishes'} from ${guestsWithWishes} ${guestsWithWishes === 1 ? 'guest' : 'guests'} are hanging on the wall.`}
                </p>
              </div>
              <Link to={`/room/${room.id}/wall`} className={buttonVariants({ variant: 'gold', size: 'lg' })}>
                Open the wish wall <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
