import React, { useState } from 'react';
import config from '../data/config.json';
import { hasReached } from '../hooks/useGameState';

/**
 * Bottom milestone dots.
 * Tap to reveal the label for each milestone.
 */
export default function MilestoneBar({ gameState }) {
  const [activeLabel, setActiveLabel] = useState(null);

  const milestones = config.milestones;

  function handleDotTap(m) {
    const label = hasReached(gameState, m.requiredState)
      ? `✓ ${m.label}`
      : `◦ ${m.label}`;
    setActiveLabel(label);
    setTimeout(() => setActiveLabel(null), 1800);
  }

  return (
    <div className="flex flex-col items-center gap-1 px-4 py-2 bg-office-wall border-t border-slate-700/50">
      {/* Label tooltip */}
      <div
        className={`
          text-xs text-slate-400 font-medium h-4
          transition-opacity duration-300
          ${activeLabel ? 'opacity-100' : 'opacity-0'}
        `}
      >
        {activeLabel || ''}
      </div>

      {/* Dots */}
      <div className="flex items-center gap-4">
        {milestones.map((m) => {
          const filled = hasReached(gameState, m.requiredState);
          return (
            <button
              key={m.id}
              onClick={() => handleDotTap(m)}
              className="p-2 -m-2 btn-press"
              aria-label={m.label}
            >
              <div
                className={`
                  milestone-fill w-3 h-3 rounded-full
                  ${filled
                    ? 'bg-amber-400 scale-110 shadow-[0_0_6px_#f59e0b]'
                    : 'bg-slate-700 border border-slate-600'}
                `}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
