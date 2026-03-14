import { useEffect, useRef } from 'react';
import config from '../data/config.json';
import { STATES } from './useGameState';

/**
 * Fires TICK_ENERGY once per minute (prototype rate) while the game is active.
 * Does not run during NEW_GAME state.
 */
export function useEnergy(dispatch, gameState) {
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  useEffect(() => {
    if (gameState === STATES.NEW_GAME) return;

    const ms = 60_000 / config.energy.regenPerMinute; // ms per tick
    const id = setInterval(() => {
      dispatchRef.current({ type: 'TICK_ENERGY' });
    }, ms);

    return () => clearInterval(id);
  }, [gameState]);
}
