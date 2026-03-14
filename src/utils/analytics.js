/**
 * Lightweight analytics for playtest review.
 * All events are console-logged. Supabase logging can be wired in Week 4.
 *
 * Usage: logEvent('employee_hired', { candidate: 'maya' })
 */

const SESSION_START = Date.now();

function timestamp() {
  const elapsed = Math.round((Date.now() - SESSION_START) / 1000);
  return `+${elapsed}s`;
}

export function logEvent(name, data = {}) {
  const payload = { event: name, t: timestamp(), ...data };
  console.log('[TAT EVENT]', JSON.stringify(payload));
}

// ─── Named event helpers ──────────────────────────────────────────────────────

export const Analytics = {
  sessionStart: (sessionCount) =>
    logEvent('session_start', { session: sessionCount }),

  introComplete: () =>
    logEvent('intro_complete'),

  receptionComplete: (config) =>
    logEvent('reception_complete', config),

  employeeHired: (candidate) =>
    logEvent('employee_hired', { candidate }),

  sessionEnd: (gameState, energy) =>
    logEvent('session_end', { state: gameState, energy }),

  dialogueChoice: (beatId, choiceText) =>
    logEvent('dialogue_choice', { beat: beatId, choice: choiceText }),

  stateMismatch: (expected, actual) =>
    logEvent('state_mismatch', { expected, actual }),
};
