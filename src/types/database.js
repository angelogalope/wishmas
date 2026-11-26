/** Table names used with supabase.from(). */
export const TABLES = {
  ROOMS: 'rooms',
  PARTICIPANTS: 'participants',
  WISHLISTS: 'wishlists',
};

/** Postgres RPC functions. Each one enforces its own rules server-side. */
export const RPC = {
  CREATE_ROOM: 'create_room',
  JOIN_ROOM: 'join_room',
  UPDATE_ROOM: 'update_room',
  CLOSE_ROOM: 'close_room',
  REMOVE_PARTICIPANT: 'remove_participant',
  START_SECRET_SANTA: 'start_secret_santa',
  GET_MY_ASSIGNMENT: 'get_my_assignment',
  MARK_ASSIGNMENT_REVEALED: 'mark_assignment_revealed',
  GET_DRAW_PROGRESS: 'get_draw_progress',
};
