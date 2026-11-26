import { supabase } from './supabase';
import { ensureSession } from './session';

/**
 * Calls a Postgres RPC function with the guest session attached.
 * Business errors arrive as Postgres exception messages (e.g. "ROOM_FULL").
 */
export async function callRpc(fnName, params = {}) {
  await ensureSession();
  const { data, error } = await supabase.rpc(fnName, params);
  if (error) {
    console.error(`[rpc] ${fnName} failed`, { message: error.message, code: error.code, details: error.details, hint: error.hint });
    throw error;
  }
  return data;
}
