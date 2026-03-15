import { useReducer, useEffect, useCallback } from 'react';
import config from '../data/config.json';

// ─── State IDs ────────────────────────────────────────────────────────────────
export const STATES = {
  NEW_GAME:         'NEW_GAME',
  INTRO_STARTED:    'INTRO_STARTED',
  AGENCY_NAMED:     'AGENCY_NAMED',
  INTRO_COMPLETE:   'INTRO_COMPLETE',
  RECEPTION_SETUP:  'RECEPTION_SETUP',
  RECEPTION_ACTIVE: 'RECEPTION_ACTIVE',
  HIRING_OPEN:      'HIRING_OPEN',
  EMPLOYEE_HIRED:   'EMPLOYEE_HIRED',
  PHASE1_COMPLETE:  'PHASE1_COMPLETE',
  DAY2_RETURN:      'DAY2_RETURN',
  DAY2_COMPLETE:    'DAY2_COMPLETE',   // 11th state — end of Phase 1 scope
};

// Ordered list used for milestone comparisons
export const STATE_ORDER = [
  STATES.NEW_GAME,
  STATES.INTRO_STARTED,
  STATES.AGENCY_NAMED,
  STATES.INTRO_COMPLETE,
  STATES.RECEPTION_SETUP,
  STATES.RECEPTION_ACTIVE,
  STATES.HIRING_OPEN,
  STATES.EMPLOYEE_HIRED,
  STATES.PHASE1_COMPLETE,
  STATES.DAY2_RETURN,
  STATES.DAY2_COMPLETE,
];

export function stateIndex(stateId) {
  return STATE_ORDER.indexOf(stateId);
}

export function hasReached(currentState, targetState) {
  return stateIndex(currentState) >= stateIndex(targetState);
}

// ─── localStorage key ─────────────────────────────────────────────────────────
const SAVE_KEY = 'tom_agency_tycoon_save';

// ─── Initial state ────────────────────────────────────────────────────────────
const INITIAL_STATE = {
  gameState:        STATES.NEW_GAME,
  agencyName:          null,    // chosen during founding moment
  receptionConfig: {
    tone:  null,   // 'casual' | 'professional'
    hours: null,   // 'business' | 'extended'
    info:  null,   // 'basic' | 'full'
  },
  hiredEmployee:       null,    // 'maya' | 'jordan'
  energy:              config.energy.startingEnergy,
  lastSaveTimestamp:   null,
  sessionCount:        0,
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
function gameReducer(state, action) {
  switch (action.type) {

    case 'START_NEW_GAME':
      return {
        ...INITIAL_STATE,
        gameState:          STATES.INTRO_STARTED,
        sessionCount:       1,
        lastSaveTimestamp:  Date.now(),
      };

    // Move to an explicit next state
    case 'ADVANCE_STATE':
      return { ...state, gameState: action.nextState };

    // Save the chosen agency name
    case 'SET_AGENCY_NAME':
      return { ...state, agencyName: action.name };

    // Save one or more reception decisions at a time
    case 'SET_RECEPTION_CONFIG':
      return {
        ...state,
        receptionConfig: { ...state.receptionConfig, ...action.config },
      };

    // Record which candidate was hired
    case 'HIRE_EMPLOYEE':
      return { ...state, hiredEmployee: action.employee };

    // Energy mutations
    case 'DEDUCT_ENERGY':
      return { ...state, energy: Math.max(0, state.energy - action.amount) };

    case 'TICK_ENERGY':
      return { ...state, energy: Math.min(config.energy.max, state.energy + 1) };

    // Hydrate from localStorage (energy already adjusted by caller)
    case 'LOAD_SAVE':
      return { ...action.savedState };

    default:
      return state;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useGameState() {
  const [state, dispatch] = useReducer(gameReducer, INITIAL_STATE);

  // Persist on every meaningful state change
  useEffect(() => {
    if (state.gameState === STATES.NEW_GAME) return;
    persist(state);
  }, [state]);

  // Also persist on tab/window close
  useEffect(() => {
    const handler = () => {
      if (state.gameState !== STATES.NEW_GAME) persist(state);
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [state]);

  // ── Save helper ─────────────────────────────────────────────────────────────
  function persist(s) {
    const payload = {
      gameState:         s.gameState,
      agencyName:        s.agencyName,
      receptionConfig:   s.receptionConfig,
      hiredEmployee:     s.hiredEmployee,
      energy:            s.energy,
      lastSaveTimestamp: Date.now(),
      sessionCount:      s.sessionCount,
    };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.warn('[TAT] Could not write localStorage:', e);
    }
  }

  // ── Public API ───────────────────────────────────────────────────────────────
  const hasSave = useCallback(() => {
    return !!localStorage.getItem(SAVE_KEY);
  }, []);

  /**
   * Load saved game. Applies energy regen based on elapsed time.
   * Automatically upgrades PHASE1_COMPLETE → DAY2_RETURN for returning players.
   * Returns true if a save was found and loaded, false otherwise.
   */
  const loadSave = useCallback(() => {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;

    try {
      const saved = JSON.parse(raw);
      const now = Date.now();

      // Energy regen: 1 unit per minute while away (capped at max)
      const minutesElapsed = saved.lastSaveTimestamp
        ? Math.max(0, (now - saved.lastSaveTimestamp) / 60_000)
        : 0;
      const regenAmount = Math.floor(minutesElapsed * config.energy.regenPerMinute);
      const newEnergy   = Math.min(config.energy.max, (saved.energy ?? 0) + regenAmount);

      // Detect returning player
      const newSessionCount = (saved.sessionCount ?? 1) + 1;
      let gameState = saved.gameState;
      if (saved.gameState === STATES.PHASE1_COMPLETE) {
        gameState = STATES.DAY2_RETURN;
      }

      dispatch({
        type: 'LOAD_SAVE',
        savedState: {
          ...saved,
          energy:            newEnergy,
          gameState,
          sessionCount:      newSessionCount,
          lastSaveTimestamp: now,
        },
      });

      console.log(`[TAT] Save loaded | state: ${gameState} | energy: ${newEnergy} | session: ${newSessionCount}`);
      return true;
    } catch (e) {
      console.error('[TAT] Failed to parse save:', e);
      return false;
    }
  }, []);

  const clearSave = useCallback(() => {
    localStorage.removeItem(SAVE_KEY);
    console.log('[TAT] Save cleared');
  }, []);

  return { state, dispatch, hasSave, loadSave, clearSave };
}
