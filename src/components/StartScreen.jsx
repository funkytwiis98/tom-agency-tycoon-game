import React, { useEffect, useState } from 'react';
import config from '../data/config.json';

/**
 * Screen 1: Start Screen
 * Shows on NEW_GAME state. Dead simple — title, new/continue, version.
 */
export default function StartScreen({ onNewGame, onContinue, hasSave, onClearSave }) {
  const [showReset, setShowReset] = useState(false);
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    // Slight delay so the fade-in feels intentional
    const t = setTimeout(() => setFadeIn(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      className={`
        flex flex-col items-center justify-between
        h-full w-full bg-office-bg
        transition-opacity duration-700
        ${fadeIn ? 'opacity-100' : 'opacity-0'}
      `}
    >
      {/* Top spacer */}
      <div className="flex-1" />

      {/* Title block */}
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        {/* Logo placeholder — colored rectangle with label */}
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mb-2"
          style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
        >
          <span className="text-white font-bold text-3xl tracking-tight">T</span>
        </div>

        <h1 className="text-white font-bold tracking-tight leading-none"
            style={{ fontSize: 'clamp(2rem, 8vw, 3rem)' }}>
          Tom Agency
        </h1>
        <h2 className="text-amber-400 font-semibold tracking-widest uppercase text-sm">
          Tycoon
        </h2>

        <p className="text-slate-400 text-sm mt-2 max-w-xs leading-relaxed">
          Build an AI-powered agency from scratch.<br />
          Tom's waiting.
        </p>
      </div>

      {/* Buttons */}
      <div className="flex flex-col items-center gap-3 w-full px-8 mt-10">
        {hasSave && (
          <button
            onClick={onContinue}
            className="
              btn-press w-full max-w-xs py-4 rounded-2xl
              bg-amber-500 hover:bg-amber-400 active:bg-amber-600
              text-white font-bold text-lg
              transition-colors duration-150
            "
          >
            Continue
          </button>
        )}

        <button
          onClick={onNewGame}
          className={`
            btn-press w-full max-w-xs py-4 rounded-2xl
            font-bold text-lg transition-colors duration-150
            ${hasSave
              ? 'bg-slate-700 hover:bg-slate-600 text-slate-200'
              : 'bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-white'}
          `}
        >
          {hasSave ? 'New Agency' : 'New Agency'}
        </button>
      </div>

      {/* Bottom meta */}
      <div className="flex flex-col items-center gap-2 py-8">
        {/* Dev reset (hidden behind tap) */}
        {hasSave && (
          <button
            onDoubleClick={() => setShowReset(true)}
            onClick={() => showReset && (onClearSave(), setShowReset(false))}
            className="text-slate-700 text-xs py-1 px-3"
          >
            {showReset ? '⚠ Tap again to clear save' : '·'}
          </button>
        )}
        <span className="text-slate-700 text-xs">
          v{config.version} · Phase 1 Prototype
        </span>
      </div>
    </div>
  );
}
