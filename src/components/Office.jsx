import React, { useState, useEffect, useRef, useCallback } from 'react';
import EnergyBar       from './EnergyBar';
import MilestoneBar    from './MilestoneBar';
import TomDialogue     from './TomDialogue';
import ReceptionSetup  from './ReceptionSetup';
import HireEmployee    from './HireEmployee';
import EmployeeCard    from './EmployeeCard';
import candidates      from '../data/candidates.json';
import config          from '../data/config.json';
import { STATES, hasReached } from '../hooks/useGameState';
import { Analytics }   from '../utils/analytics';

// Map naming branch beat IDs → display names
const NAMING_MAP = {
  naming_first_call: 'First Call Agency',
  naming_vela:       'Vela & Co.',
  naming_studio_one: 'Studio One',
  naming_later:      'Our Agency',
};

/**
 * Screen 2: Office View (main screen)
 * All game orchestration lives here — dialogue sequencing, screen overlays,
 * character positions, spatial office rendering.
 *
 * Props:
 *   state    — full game state object
 *   dispatch — game state dispatch function
 */
export default function Office({ state, dispatch }) {
  const { gameState, energy, agencyName, receptionConfig, hiredEmployee, sessionCount } = state;

  // ── UI state ──────────────────────────────────────────────────────────────
  const [activeBeatId, setActiveBeatId]         = useState(null);
  const [dialogueVisible, setDialogueVisible]   = useState(false);
  const [activeOverlay, setActiveOverlay]       = useState(null); // 'reception' | 'hire'
  const [showEmployeeCard, setShowEmployeeCard] = useState(false);
  const [employeeEntering, setEmployeeEntering] = useState(false);
  const [tapHint, setTapHint]                   = useState(true);
  const [idleBubble, setIdleBubble]             = useState(null);

  const autoDialogueTimer = useRef(null);
  const idleBubbleTimer   = useRef(null);
  const hasAutoFired      = useRef({});

  // ── Employee data helpers ─────────────────────────────────────────────────
  const employeeData = hiredEmployee ? candidates.find(c => c.id === hiredEmployee) : null;
  const employeeName = employeeData?.name ?? '';
  const templateVars = { employeeName };

  // ── Derived display values ────────────────────────────────────────────────
  const displayName  = agencyName || 'Tom Agency';
  const hasNamed     = hasReached(gameState, STATES.AGENCY_NAMED);

  // ── Open a dialogue beat ─────────────────────────────────────────────────
  const openBeat = useCallback((beatId) => {
    setActiveBeatId(beatId);
    setDialogueVisible(true);
    setTapHint(false);
  }, []);

  // ── Auto-fire dialogue beats keyed to state ───────────────────────────────
  useEffect(() => {
    // On INTRO_STARTED, auto-open intro immediately
    if (gameState === STATES.INTRO_STARTED && !hasAutoFired.current['intro']) {
      hasAutoFired.current['intro'] = true;
      openBeat('intro');
      return;
    }

    // On RECEPTION_ACTIVE, fire the activated celebration beat once
    if (gameState === STATES.RECEPTION_ACTIVE && !hasAutoFired.current['reception_activated']) {
      hasAutoFired.current['reception_activated'] = true;
      openBeat('reception_activated');
      return;
    }

    // On EMPLOYEE_HIRED, fire the hired beat once
    if (gameState === STATES.EMPLOYEE_HIRED && !hasAutoFired.current['employee_hired']) {
      hasAutoFired.current['employee_hired'] = true;
      setEmployeeEntering(true);
      setTimeout(() => setEmployeeEntering(false), 1400);
      setTimeout(() => openBeat('employee_hired'), 800);
      return;
    }

    // On DAY2_RETURN: greeting fires on mount
    if (gameState === STATES.DAY2_RETURN && !hasAutoFired.current['day2_return']) {
      hasAutoFired.current['day2_return'] = true;
      setTimeout(() => openBeat('day2_return'), 500);
      return;
    }
  }, [gameState, openBeat]);

  // ── When a dialogue beat completes ───────────────────────────────────────
  const onDialogueComplete = useCallback((advanceTo) => {
    setDialogueVisible(false);

    // ── Agency naming: determine chosen name from the branch beat ID ──
    if (advanceTo === STATES.AGENCY_NAMED) {
      const chosenName = NAMING_MAP[activeBeatId] || 'Our Agency';
      dispatch({ type: 'SET_AGENCY_NAME', name: chosenName });
      dispatch({ type: 'ADVANCE_STATE', nextState: STATES.AGENCY_NAMED });
      setActiveBeatId(null);
      setTimeout(() => openBeat('post_naming'), 800);
      return;
    }

    setActiveBeatId(null);

    if (advanceTo === STATES.INTRO_COMPLETE) {
      dispatch({ type: 'ADVANCE_STATE', nextState: STATES.INTRO_COMPLETE });
      // Show the reception prompt
      setTimeout(() => openBeat('reception_lead_in'), 600);
      return;
    }

    if (advanceTo === STATES.RECEPTION_SETUP) {
      dispatch({ type: 'ADVANCE_STATE', nextState: STATES.RECEPTION_SETUP });
      setActiveOverlay('reception');
      return;
    }

    if (advanceTo === STATES.HIRING_OPEN) {
      dispatch({ type: 'ADVANCE_STATE', nextState: STATES.HIRING_OPEN });
      setActiveOverlay('hire');
      return;
    }

    if (advanceTo === STATES.PHASE1_COMPLETE) {
      dispatch({ type: 'ADVANCE_STATE', nextState: STATES.PHASE1_COMPLETE });
      return;
    }

    if (advanceTo === STATES.DAY2_COMPLETE) {
      dispatch({ type: 'ADVANCE_STATE', nextState: STATES.DAY2_COMPLETE });
      return;
    }

    // reception_activated → schedule hiring suggestion after a brief pause
    if (gameState === STATES.RECEPTION_ACTIVE && !hasAutoFired.current['hiring_suggestion']) {
      hasAutoFired.current['hiring_suggestion'] = true;
      autoDialogueTimer.current = setTimeout(() => {
        openBeat('hiring_suggestion');
      }, 2500);
      return;
    }

    // employee_hired beat done → fire day1 wrapup after delay
    if (gameState === STATES.EMPLOYEE_HIRED && !hasAutoFired.current['day1_wrapup']) {
      hasAutoFired.current['day1_wrapup'] = true;
      autoDialogueTimer.current = setTimeout(() => {
        openBeat('day1_wrapup');
      }, 3000);
      return;
    }
  }, [dispatch, gameState, activeBeatId, openBeat]);

  // ── Reception setup complete ──────────────────────────────────────────────
  const onReceptionComplete = useCallback((cfg) => {
    dispatch({ type: 'SET_RECEPTION_CONFIG', config: cfg });
    dispatch({ type: 'DEDUCT_ENERGY', amount: config.energy.costs.receptionSetup });
    dispatch({ type: 'ADVANCE_STATE', nextState: STATES.RECEPTION_ACTIVE });
    setActiveOverlay(null);
    Analytics.receptionComplete(cfg);
  }, [dispatch]);

  // ── Hire complete ─────────────────────────────────────────────────────────
  const onHireComplete = useCallback((candidateId) => {
    dispatch({ type: 'HIRE_EMPLOYEE', employee: candidateId });
    dispatch({ type: 'DEDUCT_ENERGY', amount: config.energy.costs.hireEmployee });
    dispatch({ type: 'ADVANCE_STATE', nextState: STATES.EMPLOYEE_HIRED });
    setActiveOverlay(null);
  }, [dispatch]);

  // ── Tap Tom ───────────────────────────────────────────────────────────────
  const onTapTom = useCallback(() => {
    if (dialogueVisible || activeOverlay) return;

    if (gameState === STATES.AGENCY_NAMED) {
      openBeat('post_naming');
      return;
    }
    if (gameState === STATES.INTRO_COMPLETE) {
      openBeat('reception_lead_in');
      return;
    }
    if (gameState === STATES.RECEPTION_ACTIVE) {
      if (!hasAutoFired.current['hiring_suggestion']) {
        hasAutoFired.current['hiring_suggestion'] = true;
        openBeat('hiring_suggestion');
      }
      return;
    }
    if (gameState === STATES.HIRING_OPEN) {
      setActiveOverlay('hire');
      return;
    }
  }, [dialogueVisible, activeOverlay, gameState, openBeat]);

  // ── Tap reception area ────────────────────────────────────────────────────
  const onTapReception = useCallback(() => {
    if (dialogueVisible || activeOverlay) return;
    if (gameState === STATES.INTRO_COMPLETE || gameState === STATES.RECEPTION_SETUP) {
      dispatch({ type: 'ADVANCE_STATE', nextState: STATES.RECEPTION_SETUP });
      setActiveOverlay('reception');
    }
  }, [dialogueVisible, activeOverlay, gameState, dispatch]);

  // ── Idle employee speech bubble ───────────────────────────────────────────
  useEffect(() => {
    if (!employeeData) return;

    function showRandomBubble() {
      const msgs = employeeData.idleMessages;
      const msg  = msgs[Math.floor(Math.random() * msgs.length)];
      setIdleBubble(msg);
      idleBubbleTimer.current = setTimeout(() => setIdleBubble(null), 2500);
    }

    const interval = setInterval(showRandomBubble, 14_000);
    return () => {
      clearInterval(interval);
      clearTimeout(idleBubbleTimer.current);
    };
  }, [employeeData]);

  // ── Cleanup ───────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      clearTimeout(autoDialogueTimer.current);
      clearTimeout(idleBubbleTimer.current);
    };
  }, []);

  // ── Reception config summary badge ───────────────────────────────────────
  const LABEL_MAP = {
    casual: 'Casual', professional: 'Polished',
    business: 'Business hrs', extended: 'Extended hrs',
    basic: 'Name + #', full: 'Full info',
  };

  const receptionLive = hasReached(gameState, STATES.RECEPTION_ACTIVE);
  const employeeLive  = hasReached(gameState, STATES.EMPLOYEE_HIRED);
  const phase1Done    = hasReached(gameState, STATES.PHASE1_COMPLETE);
  const day2          = gameState === STATES.DAY2_RETURN || gameState === STATES.DAY2_COMPLETE;

  // ── Show Tom tap hint ─────────────────────────────────────────────────────
  const showTomHint = tapHint
    && !dialogueVisible
    && !activeOverlay
    && (gameState === STATES.INTRO_COMPLETE || gameState === STATES.AGENCY_NAMED);

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-office-bg select-none">

      {/* ── Energy HUD ── */}
      <EnergyBar energy={energy} />

      {/* ── Office Room ── */}
      <div className="flex-1 relative overflow-hidden" style={{ background: '#1a2035' }}>

        {/* Floor */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{
            height: '55%',
            background: 'linear-gradient(to bottom, #1e2845 0%, #232d55 100%)',
            borderTop: '2px solid #2d3a6a',
          }}
        />

        {/* Back wall */}
        <div
          className="absolute top-0 left-0 right-0"
          style={{
            height: '45%',
            background: 'linear-gradient(to bottom, #131829 0%, #1a2035 100%)',
          }}
        />

        {/* ── Agency name plate on wall ── */}
        <div
          className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1"
        >
          {/* Main name */}
          <div
            className={`
              px-5 py-2 rounded-lg font-semibold tracking-wide text-center
              transition-all duration-700
              ${hasNamed
                ? 'text-amber-300 text-base border border-amber-500/40'
                : 'text-slate-400 text-xs tracking-widest uppercase border border-slate-700/40'}
            `}
            style={{ background: hasNamed ? '#1e1608' : '#161e35' }}
          >
            {hasNamed ? displayName : 'New Agency'}
          </div>

          {/* Day indicator */}
          {hasNamed && (
            <span
              className="text-[10px] font-medium tracking-wider uppercase"
              style={{ color: day2 ? '#f59e0b' : '#64748b' }}
            >
              {day2 ? 'Day 2' : 'Day 1'}
            </span>
          )}
        </div>

        {/* ── Tom character ── */}
        <div
          className="absolute flex flex-col items-center gap-0.5"
          style={{ bottom: '28%', right: '10%' }}
        >
          {/* Tom label */}
          <span
            className="text-amber-500/50 text-[9px] font-medium tracking-wider uppercase mb-1 pointer-events-none"
          >
            Co-founder
          </span>

          {/* Tap hint ring */}
          {showTomHint && (
            <div
              className="absolute -inset-3 rounded-full border-2 border-amber-400/60 tap-ring"
              style={{ zIndex: 1 }}
            />
          )}

          <button
            onClick={onTapTom}
            className="btn-press flex flex-col items-center gap-0.5 relative z-10"
            style={{
              pointerEvents: (gameState === STATES.INTRO_STARTED || dialogueVisible || activeOverlay) ? 'none' : 'auto',
            }}
          >
            {/* Tom rectangle */}
            <div
              className="w-12 h-16 rounded-t-xl flex items-end justify-center pb-1 char-bob"
              style={{
                background: 'linear-gradient(to bottom, #f59e0b, #d97706)',
              }}
            >
              <span className="text-white text-xs font-bold">T</span>
            </div>
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded"
              style={{ background: '#1e293b', color: '#f59e0b' }}
            >
              Tom
            </span>
          </button>

          {/* Tom speech indicator when it's his turn */}
          {showTomHint && (
            <span className="text-amber-400 text-[10px] font-medium animate-pulse-slow">
              tap to talk
            </span>
          )}
        </div>

        {/* ── Reception desk (appears after RECEPTION_ACTIVE) ── */}
        {receptionLive && (
          <div
            className="absolute"
            style={{ bottom: '30%', left: '8%', width: '42%' }}
          >
            {/* Desk rectangle */}
            <div
              className="w-full rounded-xl flex flex-col items-center justify-center gap-1 py-3"
              style={{
                background: '#1e3a5f',
                border: '2px solid #2d5a8e',
                minHeight: '64px',
              }}
            >
              <span className="text-sky-400 text-xs font-bold tracking-wide uppercase">
                Reception
              </span>
              {/* Config badge */}
              {receptionConfig?.tone && (
                <div className="flex flex-wrap justify-center gap-1 px-2">
                  {['tone','hours','info'].map(k => (
                    receptionConfig[k] &&
                    <span
                      key={k}
                      className="text-sky-300/70 text-[9px] px-1.5 py-0.5 rounded-full"
                      style={{ background: '#0ea5e915', border: '1px solid #0ea5e930' }}
                    >
                      {LABEL_MAP[receptionConfig[k]]}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Employee character at desk */}
            {employeeLive && employeeData && (
              <div
                className={`
                  absolute -top-14 right-4 flex flex-col items-center gap-1
                  ${employeeEntering ? 'employee-enter' : ''}
                `}
              >
                {/* Idle speech bubble */}
                {idleBubble && (
                  <div
                    className="absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap
                               px-2.5 py-1.5 rounded-xl text-[10px] text-white font-medium z-10"
                    style={{ background: '#1e293b', border: '1px solid #334155', maxWidth: '140px' }}
                  >
                    <span className="block truncate">{idleBubble}</span>
                    <div
                      className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45"
                      style={{ background: '#1e293b', borderRight: '1px solid #334155', borderBottom: '1px solid #334155' }}
                    />
                  </div>
                )}

                {/* Character rectangle */}
                <button
                  onClick={() => setShowEmployeeCard(true)}
                  className="btn-press flex flex-col items-center gap-0.5"
                >
                  <div
                    className="w-10 h-14 rounded-t-xl flex items-end justify-center pb-1 char-bob"
                    style={{ backgroundColor: employeeData.color, opacity: 0.9 }}
                  >
                    <span className="text-white text-xs font-bold">{employeeData.name[0]}</span>
                  </div>
                  <span
                    className="text-[9px] font-medium px-2 py-0.5 rounded"
                    style={{ background: '#1e293b', color: employeeData.color }}
                  >
                    {employeeData.name}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── Empty reception area indicator (before setup) ── */}
        {!receptionLive && hasReached(gameState, STATES.INTRO_COMPLETE) && (
          <button
            onClick={onTapReception}
            className="
              absolute btn-press
              rounded-xl flex flex-col items-center justify-center gap-1 py-3
              transition-colors duration-150
              border-2 border-dashed border-slate-500/50 hover:border-sky-500/50
            "
            style={{ bottom: '30%', left: '8%', width: '42%', minHeight: '64px' }}
          >
            <span className="text-slate-500 text-xs text-center">+ Set up reception</span>
          </button>
        )}

        {/* ── Empty reception placeholder (before intro complete) ── */}
        {!receptionLive && !hasReached(gameState, STATES.INTRO_COMPLETE) && hasReached(gameState, STATES.INTRO_STARTED) && (
          <div
            className="absolute rounded-xl flex flex-col items-center justify-center gap-1 py-3
                       border-2 border-dashed border-slate-700/30"
            style={{ bottom: '30%', left: '8%', width: '42%', minHeight: '64px' }}
          >
            <span className="text-slate-700 text-xs text-center">Reception area</span>
          </div>
        )}

        {/* ── Phase 1 complete overlay text ── */}
        {phase1Done && !day2 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div
              className="px-5 py-3 rounded-2xl text-center"
              style={{ background: '#0f1628cc', border: '1px solid #2d3a5c' }}
            >
              <div className="text-amber-400 font-bold">Good first day.</div>
              <div className="text-slate-400 text-xs mt-1">Come back tomorrow.</div>
            </div>
          </div>
        )}

        {/* ── Dialogue panel (overlays office) ── */}
        {dialogueVisible && activeBeatId && (
          <TomDialogue
            key={activeBeatId}
            beatId={activeBeatId}
            templateVars={templateVars}
            visible={dialogueVisible}
            onComplete={onDialogueComplete}
          />
        )}

        {/* ── Reception setup overlay ── */}
        {activeOverlay === 'reception' && (
          <div className="absolute inset-0 bg-office-bg z-30 panel-slide-up">
            <ReceptionSetup onComplete={onReceptionComplete} />
          </div>
        )}

        {/* ── Hire employee overlay ── */}
        {activeOverlay === 'hire' && (
          <div className="absolute inset-0 bg-office-bg z-30 panel-slide-up">
            <HireEmployee onHire={onHireComplete} />
          </div>
        )}

        {/* ── Employee card popup ── */}
        {showEmployeeCard && employeeData && (
          <EmployeeCard
            employeeId={hiredEmployee}
            onClose={() => setShowEmployeeCard(false)}
          />
        )}
      </div>

      {/* ── Milestone bar ── */}
      <MilestoneBar gameState={gameState} />
    </div>
  );
}
