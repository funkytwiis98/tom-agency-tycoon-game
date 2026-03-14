import React from 'react';
import config from '../data/config.json';

/**
 * Screen 6: Energy HUD
 * Always visible at top of Office screen.
 * Smooth fill animation via CSS transition (energy-fill class in index.css).
 */
export default function EnergyBar({ energy }) {
  const max = config.energy.max;
  const pct = Math.min(100, Math.max(0, (energy / max) * 100));

  // Color shifts: green → amber → red as energy drops
  const barColor =
    pct > 60 ? '#22c55e'   // green
    : pct > 30 ? '#f59e0b' // amber
    : '#ef4444';           // red

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-office-wall border-b border-slate-700/50">
      {/* Icon */}
      <span className="text-slate-400 text-xs select-none">⚡</span>

      {/* Bar track */}
      <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
        <div
          className="energy-fill h-full rounded-full"
          style={{
            width: `${pct}%`,
            backgroundColor: barColor,
            boxShadow: pct > 30 ? `0 0 6px ${barColor}55` : 'none',
          }}
        />
      </div>

      {/* Numeric label */}
      <span className="text-slate-300 text-xs font-mono w-14 text-right select-none">
        {Math.round(energy)}/{max}
      </span>
    </div>
  );
}
