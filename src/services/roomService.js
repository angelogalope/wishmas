import { callRpc } from '../lib/rpc';
import { ensureSession } from '../lib/session';
import { supabase } from '../lib/supabase';
import { RPC, TABLES } from '../types/database';

/** @returns {Promise<{ out_room_id: string, out_room_code: string }>} */
export async function createRoom(values) {
  const rows = await callRpc(RPC.CREATE_ROOM, {
    p_room_name: values.roomName,
    p_organizer_name: values.organizerName,
    p_max_participants: values.maxParticipants,
    p_gift_budget: values.giftBudget || null,
    p_event_date: values.eventDate || null,
    p_description: values.description || null,
    p_instructions: values.instructions || null,
  });
  return rows[0];
}

/** @returns {Promise<{ out_room_id: string, out_participant_id: string }>} */
export async function joinRoom(roomCode, participantName) {
  const rows = await callRpc(RPC.JOIN_ROOM, {
    p_room_code: roomCode,
    p_participant_name: participantName,
  });
  return rows[0];
}

/** Returns null when the caller is not a member of the room (RLS hides it). */
export async function fetchRoom(roomId) {
  await ensureSession();
  const { data, error } = await supabase
    .from(TABLES.ROOMS)
    .select('*')
    .eq('id', roomId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export function updateRoom(roomId, values) {
  return callRpc(RPC.UPDATE_ROOM, {
    p_room_id: roomId,
    p_room_name: values.roomName,
    p_max_participants: values.maxParticipants,
    p_gift_budget: values.giftBudget || null,
    p_event_date: values.eventDate || null,
    p_description: values.description || null,
    p_instructions: values.instructions || null,
  });
}

export function closeRoom(roomId) {
  return callRpc(RPC.CLOSE_ROOM, { p_room_id: roomId });
}
