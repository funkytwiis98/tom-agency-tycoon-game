import React, { useState, useEffect, useRef, useCallback } from 'react';
import dialogueData from '../data/dialogue.json';
import config from '../data/config.json';
import { Analytics } from '../utils/analytics';

/**
 * Screen 3: Tom Conversation Panel
 * Slides up from bottom. Typewriter text. Choice buttons. Auto-closes on beat end.
 *
 * Props:
 *   beatId        — which beat to play (e.g. 'intro', 'hiring_suggestion')
 *   templateVars  — object of { employeeName: 'Maya' } etc for text substitution
 *   onComplete    — callback when the beat finishes (pass advanceTo state if needed)
 *   onChoice      — callback(choiceOption) when player picks a choice
 *   visible       — controls panel visibility
 */
export default function TomDialogue({ beatId, templateVars = {}, onComplete, visible }) {
  const [lineIndex, setLineIndex]         = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping]           = useState(false);
  const [showChoices, setShowChoices]     = useState(false);
  const [currentBeat, setCurrentBeat]     = useState(null);
  const [resolvedLines, setResolvedLines] = useState([]);

  const typingRef          = useRef(null);
  const lineRef            = useRef(null);
  const beatIdRef          = useRef(null);
  const parentAdvanceToRef = useRef(null);

  // ── Resolve beat and template vars ─────────────────────────────────────────
  useEffect(() => {
    if (!beatId || !visible) return;
    if (beatId === beatIdRef.current) return; // already loaded this beat
    beatIdRef.current = beatId;

    const beat = dialogueData.beats.find(b => b.id === beatId);
    if (!beat) {
      console.warn('[TomDialogue] Beat not found:', beatId);
      return;
    }

    // Substitute template vars in text (e.g. {employeeName})
    const lines = beat.lines.map(line => {
      if (line.type === 'choice') return line;
      const resolved = Object.entries(templateVars).reduce(
        (text, [key, val]) => text.replace(new RegExp(`{${key}}`, 'g'), val),
        line.text
      );
      return { ...line, text: resolved };
    });

    parentAdvanceToRef.current = beat.advanceTo ?? null;
    setCurrentBeat(beat);
    setResolvedLines(lines);
    setLineIndex(0);
    setDisplayedText('');
    setShowChoices(false);
    setIsTyping(false);
  }, [beatId, visible]);

  // ── Typewriter for current line ─────────────────────────────────────────────
  useEffect(() => {
    if (!resolvedLines.length || lineIndex >= resolvedLines.length) return;

    const line = resolvedLines[lineIndex];
    if (!line) return;

    // Choice node — show buttons, stop typing
    if (line.type === 'choice') {
      setTimeout(() => setShowChoices(true), config.dialogue.msChoiceDelay);
      return;
    }

    setIsTyping(true);
    setDisplayedText('');
    setShowChoices(false);

    const text = line.text || '';
    let charIndex = 0;

    clearInterval(typingRef.current);
    typingRef.current = setInterval(() => {
      charIndex++;
      setDisplayedText(text.slice(0, charIndex));
      if (charIndex >= text.length) {
        clearInterval(typingRef.current);
        setIsTyping(false);
      }
    }, config.dialogue.msPerCharacter);

    return () => clearInterval(typingRef.current);
  }, [lineIndex, resolvedLines]);

  // ── Advance to next line ────────────────────────────────────────────────────
  const advanceLine = useCallback(() => {
    if (isTyping) {
      // Skip animation: show full text immediately
      clearInterval(typingRef.current);
      const line = resolvedLines[lineIndex];
      if (line && !line.type) setDisplayedText(line.text);
      setIsTyping(false);
      return;
    }

    const nextIndex = lineIndex + 1;

    if (nextIndex >= resolvedLines.length) {
      // Beat finished — use parent's advanceTo if this is a branch terminus
      const advanceTo = currentBeat?.end
        ? parentAdvanceToRef.current
        : (currentBeat?.advanceTo ?? null);
      onComplete && onComplete(advanceTo);
      return;
    }

    setTimeout(() => {
      setLineIndex(nextIndex);
    }, config.dialogue.msBetweenLines);
  }, [isTyping, lineIndex, resolvedLines, currentBeat, onComplete]);

  // ── Choice picked ───────────────────────────────────────────────────────────
  const pickChoice = useCallback((option) => {
    Analytics.dialogueChoice(beatId, option.text);
    setShowChoices(false);

    // If there's a goto branch, switch to that beat
    if (option.goto) {
      beatIdRef.current = null; // allow reload
      const branchBeat = dialogueData.beats.find(b => b.id === option.goto);
      if (branchBeat) {
        const lines = branchBeat.lines.map(line => {
          if (line.type === 'choice') return line;
          const resolved = Object.entries(templateVars).reduce(
            (text, [key, val]) => text.replace(new RegExp(`{${key}}`, 'g'), val),
            line.text
          );
          return { ...line, text: resolved };
        });
        beatIdRef.current = option.goto;
        setCurrentBeat(branchBeat);
        setResolvedLines(lines);
        setLineIndex(0);
        setDisplayedText('');
        setIsTyping(false);
        return;
      }
    }

    onComplete && onComplete(currentBeat?.advanceTo ?? null);
  }, [beatId, templateVars, currentBeat, onComplete]);

  if (!visible || !currentBeat) return null;

  const currentLine = resolvedLines[lineIndex];
  const isAction    = currentLine?.speaker === 'action';

  return (
    <div className="absolute inset-0 flex items-end z-20 pointer-events-none">
      {/* Tap-to-advance zone (full screen behind panel) */}
      <div
        className="absolute inset-0 pointer-events-auto"
        onClick={!showChoices ? advanceLine : undefined}
      />

      {/* Panel */}
      <div
        className="relative w-full pointer-events-auto panel-slide-up"
        style={{
          background:   'linear-gradient(to top, #0f1628 0%, #161e36 100%)',
          borderTop:    '1px solid #2d3a5c',
          borderRadius: '24px 24px 0 0',
          minHeight:    '200px',
          maxHeight:    '55vh',
        }}
      >
        {/* Tom header */}
        <div className="flex items-center gap-3 px-5 pt-4 pb-3 border-b border-slate-700/40">
          {/* Tom avatar placeholder */}
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center
                       font-bold text-white text-base flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
          >
            T
          </div>
          <div>
            <div className="text-white font-semibold text-sm">Tom</div>
            <div className="text-slate-500 text-xs">Co-founder</div>
          </div>

          {/* Typing indicator */}
          {isTyping && (
            <div className="ml-auto flex gap-1 items-center pr-1">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-amber-400"
                  style={{
                    animation: `blink 1s ease-in-out ${i * 0.2}s infinite`,
                    opacity: 0.6,
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Dialogue text */}
        <div className="px-5 py-4 min-h-[80px]">
          {currentLine?.type !== 'choice' && (
            <p
              className={`
                leading-relaxed text-base
                ${isAction
                  ? 'text-slate-500 italic text-sm'
                  : 'text-slate-100'}
              `}
            >
              {displayedText}
              {isTyping && <span className="typewriter-cursor" />}
            </p>
          )}
        </div>

        {/* Choices or Continue */}
        <div className="px-5 pb-6 flex flex-col gap-2">
          {showChoices && currentLine?.type === 'choice' ? (
            currentLine.options.map((opt, i) => (
              <button
                key={i}
                onClick={() => pickChoice(opt)}
                className="
                  btn-press w-full py-3.5 px-4 rounded-xl text-left
                  font-medium text-sm text-white
                  border border-amber-500/40 bg-amber-500/10
                  hover:bg-amber-500/20 active:bg-amber-500/30
                  transition-colors duration-150
                "
              >
                {opt.text}
              </button>
            ))
          ) : !isTyping && !showChoices ? (
            <button
              onClick={advanceLine}
              className="
                btn-press self-end py-2 px-5 rounded-xl
                text-slate-400 text-sm font-medium
                border border-slate-700 hover:border-slate-500
                hover:text-slate-200 transition-colors duration-150
              "
            >
              Continue →
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
