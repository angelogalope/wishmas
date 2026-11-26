import { callRpc } from '../lib/rpc';
import { ensureSession } from '../lib/session';
import { supabase } from '../lib/supabase';
import { RPC, TABLES } from '../types/database';
import { STORAGE_BUCKET } from '../types/wishlist';

export async function fetchParticipants(roomId) {
  await ensureSession();
  const { data, error } = await supabase
    .from(TABLES.PARTICIPANTS)
    .select('*')
    .eq('room_id', roomId)
    .order('joined_at', { ascending: true });
  if (error) throw error;
  return data;
}

/** Removes a participant before the draw, then clears their uploaded images. */
export async function removeParticipant(roomId, participantId) {
  await callRpc(RPC.REMOVE_PARTICIPANT, {
    p_room_id: roomId,
    p_participant_id: participantId,
  });

  const folder = `${roomId}/${participantId}`;
  const { data: files } = await supabase.storage
    .from(STORAGE_BUCKET)
    .list(folder, { limit: 100 });
  const paths = (files ?? []).filter((file) => file.id).map((file) => `${folder}/${file.name}`);
  if (paths.length) {
    await supabase.storage.from(STORAGE_BUCKET).remove(paths);
  }
}
