import { useCallback, useState } from 'react';

const storageKey = (roomId) => `wishmas-unwrapped-${roomId}`;

function readUnwrapped(roomId) {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey(roomId)) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Tracks which wishes this browser has unwrapped. The state is private to the
 * browser and saved per room, so other guests never see it.
 */
export function useUnwrapState(roomId) {
  const [state, setState] = useState(() => ({ roomId, ids: readUnwrapped(roomId) }));
  const current = state.roomId === roomId ? state.ids : readUnwrapped(roomId);

  const save = useCallback(
    (ids) => {
      setState({ roomId, ids });
      try {
        window.localStorage.setItem(storageKey(roomId), JSON.stringify(ids));
      } catch {
        // Storage can be blocked (private mode); unwrapping still works for this visit.
      }
    },
    [roomId],
  );

  const open = useCallback(
    (id) => {
      if (!current.includes(id)) save([...current, id]);
    },
    [current, save],
  );

  const wrap = useCallback((id) => save(current.filter((existing) => existing !== id)), [current, save]);

  const unwrapAll = useCallback(
    (ids) => save([...new Set([...current, ...ids])]),
    [current, save],
  );

  const wrapAll = useCallback(() => save([]), [save]);

  return {
    isUnwrapped: (id) => current.includes(id),
    open,
    wrap,
    unwrapAll,
    wrapAll,
  };
}
