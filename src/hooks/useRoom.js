import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { SIGNED_URL_TTL_SECONDS } from '../types/wishlist';
import { fetchRoom } from '../services/roomService';
import { fetchParticipants } from '../services/participantService';
import { fetchWishlists, getImageUrls } from '../services/wishlistService';

const URL_REFRESH_MS = (SIGNED_URL_TTL_SECONDS - 15 * 60) * 1000;

const INITIAL_STATE = {
  room: null,
  participants: [],
  wishlists: [],
  imageUrls: {},
  loading: true,
  notMember: false,
  error: null,
};

/**
 * Loads a room with its participants and wishlists, and keeps them live
 * through Supabase Realtime. Assignments are never loaded here.
 */
export function useRoom(roomId) {
  const [state, setState] = useState(INITIAL_STATE);
  const urlCache = useRef({});

  const load = useCallback(async () => {
    try {
      const room = await fetchRoom(roomId);
      if (!room) {
        setState({ ...INITIAL_STATE, loading: false, notMember: true });
        return;
      }

      const participants = await fetchParticipants(roomId);
      const wishlists = await fetchWishlists(participants.map((p) => p.id));

      const now = Date.now();
      const paths = [...new Set(wishlists.map((w) => w.image_path).filter(Boolean))];
      const stalePaths = paths.filter(
        (path) => !urlCache.current[path] || now - urlCache.current[path].at > URL_REFRESH_MS,
      );

      if (stalePaths.length) {
        const fresh = await getImageUrls(stalePaths);
        for (const path of stalePaths) {
          if (fresh[path]) urlCache.current[path] = { url: fresh[path], at: now };
        }
      }

      const imageUrls = Object.fromEntries(
        paths.filter((path) => urlCache.current[path]).map((path) => [path, urlCache.current[path].url]),
      );

      setState({ room, participants, wishlists, imageUrls, loading: false, notMember: false, error: null });
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error }));
    }
  }, [roomId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let timer;
    const scheduleReload = () => {
      clearTimeout(timer);
      timer = setTimeout(load, 150);
    };

    const channel = supabase
      .channel(`wishmas-room-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rooms', filter: `id=eq.${roomId}` }, scheduleReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'participants', filter: `room_id=eq.${roomId}` }, scheduleReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'wishlists' }, scheduleReload)
      .subscribe();

    return () => {
      clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [roomId, load]);

  return { ...state, reload: load };
}
