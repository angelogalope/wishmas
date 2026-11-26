const MESSAGES = {
  ROOM_NOT_FOUND: 'Room not found. Please check your room code.',
  ROOM_FULL: 'This room is already full! Please contact the organizer.',
  ROOM_CLOSED: 'This room has been closed and is no longer accepting guests.',
  DRAW_STARTED: 'The Secret Santa draw has already started, so this change is no longer possible.',
  NAME_TAKEN: 'Someone in this room already uses that name. Please choose another.',
  INVALID_NAME: 'Please enter a name between 1 and 40 characters.',
  INVALID_ROOM_NAME: 'Room names need between 2 and 80 characters.',
  INVALID_CAPACITY: 'Maximum participants must be between 2 and 200.',
  INVALID_LENGTH: 'One of your text fields is too long. Please shorten it and try again.',
  CAPACITY_BELOW_PARTICIPANTS: 'Capacity cannot be lower than the number of people already in the room.',
  NOT_AUTHENTICATED: 'Your guest session has expired. Please refresh the page and try again.',
  NOT_ORGANIZER: 'Only the room organizer can do that.',
  ROOM_NOT_FULL: 'The room must be exactly full before the draw can start.',
  WISHLISTS_INCOMPLETE: 'Every participant needs at least one wishlist item before the draw.',
  NOT_ENOUGH_PARTICIPANTS: 'At least two participants are needed for a Secret Santa draw.',
  CANNOT_REMOVE_ORGANIZER: 'The organizer cannot be removed from their own room.',
  PARTICIPANT_NOT_FOUND: 'That participant is no longer in the room.',
  CODE_GENERATION_FAILED: 'We could not generate a room code. Please try again.',
};

const KEYS = Object.keys(MESSAGES);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const raw = typeof error === 'string' ? error : error?.message || '';
  const key = KEYS.find((k) => raw.includes(k));
  if (key) return MESSAGES[key];
  if (raw && !/^[A-Z_]+$/.test(raw)) return raw;
  return fallback;
}
