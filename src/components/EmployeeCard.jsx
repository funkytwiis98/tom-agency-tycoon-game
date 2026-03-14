import React from 'react';
import candidates from '../data/candidates.json';

/**
 * Popup card shown when the player taps a hired employee.
 * Scaffold — wired with full idle messages in Week 4.
 */
export default function EmployeeCard({ employeeId, onClose }) {
  const candidate = candidates.find(c => c.id === employeeId);
  if (!candidate) return null;

  return (
    <div
      className="absolute inset-0 flex items-end justify-center z-30"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40" />

      {/* Card */}
      <div
        className="relative w-full max-w-sm mx-4 mb-6 rounded-2xl overflow-hidden panel-slide-up"
        style={{ background: '#1e2540', border: '1px solid #334155' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center gap-3 p-4"
          style={{ borderBottom: '1px solid #334155' }}
        >
          {/* Portrait placeholder */}
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-lg flex-shrink-0"
            style={{ backgroundColor: candidate.color }}
          >
            {candidate.name[0]}
          </div>
          <div>
            <div className="text-white font-semibold">{candidate.name}</div>
            <div className="text-slate-400 text-sm">{candidate.role}</div>
          </div>
          <button
            onClick={onClose}
            className="ml-auto text-slate-500 hover:text-slate-300 text-xl leading-none p-2 -m-1 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            ×
          </button>
        </div>

        {/* Body */}
        <div className="p-4 flex flex-col gap-3">
          <p className="text-slate-300 text-sm leading-relaxed">
            {candidate.description}
          </p>
          <div className="flex flex-col gap-2">
            <div className="flex gap-2 items-start">
              <span className="text-green-400 text-xs font-bold mt-0.5">↑</span>
              <span className="text-slate-300 text-sm">{candidate.strength}</span>
            </div>
            <div className="flex gap-2 items-start">
              <span className="text-amber-400 text-xs font-bold mt-0.5">↓</span>
              <span className="text-slate-400 text-sm">{candidate.weakness}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
