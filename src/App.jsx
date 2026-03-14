import React, { useEffect, useRef } from 'react';
import { useGameState, STATES }  from './hooks/useGameState';
import { useEnergy }             from './hooks/useEnergy';
import { Analytics }             from './utils/analytics';
import StartScreen               from './components/StartScreen';
import Office                    from './components/Office';

export default function App() {
  const { state, dispatch, hasSave, loadSave, clearSave } = useGameState();
  const analyticsRef = useRef(false);

  // Wire energy regen interval
  useEnergy(dispatch, state.gameState);

  // Log session start once
  useEffect(() => {
    if (!analyticsRef.current && state.gameState !== STATES.NEW_GAME) {
      analyticsRef.current = true;
      Analytics.sessionStart(state.sessionCount);
    }
  }, [state.gameState, state.sessionCount]);

  // Log session end on unmount / hide
  useEffect(() => {
    function handleHide() {
      if (state.gameState !== STATES.NEW_GAME) {
        Analytics.sessionEnd(state.gameState, state.energy);
      }
    }
    function handleVisibility() {
      if (document.visibilityState === 'hidden') handleHide();
    }
    window.addEventListener('beforeunload', handleHide);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('beforeunload', handleHide);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [state.gameState, state.energy]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  function handleNewGame() {
    clearSave();
    dispatch({ type: 'START_NEW_GAME' });
    analyticsRef.current = false;
  }

  function handleContinue() {
    loadSave();
  }

  // ── Routing ───────────────────────────────────────────────────────────────
  const onStartScreen = state.gameState === STATES.NEW_GAME;

  return (
    <div
      className="relative w-full overflow-hidden bg-office-bg"
      style={{ height: '100dvh' }}
    >
      {onStartScreen ? (
        <StartScreen
          onNewGame={handleNewGame}
          onContinue={handleContinue}
          hasSave={hasSave()}
          onClearSave={() => { clearSave(); }}
        />
      ) : (
        <Office state={state} dispatch={dispatch} />
      )}
    </div>
  );
}
