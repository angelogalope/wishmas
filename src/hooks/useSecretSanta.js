import { useCallback, useEffect, useState } from 'react';
import { getMyAssignment, markAssignmentRevealed } from '../services/secretSantaService';

/** Loads only the current participant's assignment. */
export function useSecretSanta(roomId) {
  const [state, setState] = useState({ assignment: null, loading: true, error: null });

  const load = useCallback(async () => {
    try {
      const assignment = await getMyAssignment(roomId);
      setState({ assignment, loading: false, error: null });
    } catch (error) {
      setState({ assignment: null, loading: false, error });
    }
  }, [roomId]);

  useEffect(() => {
    load();
  }, [load]);

  const markRevealed = useCallback(async () => {
    await markAssignmentRevealed(roomId);
    await load();
  }, [roomId, load]);

  return { ...state, markRevealed, reload: load };
}
