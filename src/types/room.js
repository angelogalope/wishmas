/**
 * @typedef {'WAITING' | 'FULL' | 'DRAW_READY' | 'DRAW_COMPLETED' | 'CLOSED'} RoomStatus
 *
 * @typedef {Object} Room
 * @property {string} id
 * @property {string} room_code
 * @property {string} room_name
 * @property {string} organizer_id
 * @property {number} max_participants
 * @property {string | null} gift_budget
 * @property {string | null} event_date
 * @property {string | null} description
 * @property {string | null} instructions
 * @property {RoomStatus} status
 * @property {string} created_at
 * @property {string} updated_at
 */

export const ROOM_STATUS = {
  WAITING: 'WAITING',
  FULL: 'FULL',
  DRAW_READY: 'DRAW_READY',
  DRAW_COMPLETED: 'DRAW_COMPLETED',
  CLOSED: 'CLOSED',
};

export const ROOM_STATUS_META = {
  WAITING: { label: 'Waiting for guests', tone: 'gold' },
  FULL: { label: 'Full · collecting wishes', tone: 'default' },
  DRAW_READY: { label: 'Ready for the draw', tone: 'green' },
  DRAW_COMPLETED: { label: 'Draw complete', tone: 'red' },
  CLOSED: { label: 'Closed', tone: 'muted' },
};

export const CAPACITY = {
  MIN: 2,
  MAX: 200,
};
