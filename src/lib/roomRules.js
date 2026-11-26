import { ROOM_STATUS } from '../types/room';

export function isRoomEditable(status) {
  return status !== ROOM_STATUS.CLOSED && status !== ROOM_STATUS.DRAW_COMPLETED;
}

/**
 * Client-side mirror of the draw rules. The database enforces them again
 * inside start_secret_santa, so this only drives what the UI shows.
 */
export function getRoomSummary(room, participants, wishlists) {
  const max = room.max_participants;
  const count = participants.length;
  const participantsWithWishes = new Set(wishlists.map((w) => w.participant_id));
  const missingWishlists = participants.filter((p) => !participantsWithWishes.has(p.id));
  const isFull = count >= max;
  const isDrawCompleted = room.status === ROOM_STATUS.DRAW_COMPLETED;
  const isClosed = room.status === ROOM_STATUS.CLOSED;

  return {
    max,
    count,
    remaining: Math.max(0, max - count),
    isFull,
    isDrawCompleted,
    isClosed,
    participantsWithWishes,
    missingWishlists,
    wishlistsComplete: count - missingWishlists.length,
    canDraw: count === max && missingWishlists.length === 0 && !isDrawCompleted && !isClosed,
  };
}
