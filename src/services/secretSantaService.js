import { callRpc } from '../lib/rpc';
import { RPC } from '../types/database';

export function startSecretSanta(roomId) {
  return callRpc(RPC.START_SECRET_SANTA, { p_room_id: roomId });
}

/** Returns only the caller's own assignment, or null if no draw has happened. */
export async function getMyAssignment(roomId) {
  const rows = await callRpc(RPC.GET_MY_ASSIGNMENT, { p_room_id: roomId });
  const row = rows?.[0];
  if (!row) return null;
  return {
    recipientId: row.out_recipient_id,
    recipientName: row.out_recipient_name,
    revealedAt: row.out_revealed_at,
  };
}

export function markAssignmentRevealed(roomId) {
  return callRpc(RPC.MARK_ASSIGNMENT_REVEALED, { p_room_id: roomId });
}

/** Organizer-only aggregate counts. Never returns who is gifting whom. */
export async function getDrawProgress(roomId) {
  const rows = await callRpc(RPC.GET_DRAW_PROGRESS, { p_room_id: roomId });
  return {
    total: rows?.[0]?.out_total ?? 0,
    revealed: rows?.[0]?.out_revealed ?? 0,
  };
}
