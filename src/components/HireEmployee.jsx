import React, { useState } from 'react';
import candidates from '../data/candidates.json';
import { Analytics } from '../utils/analytics';

export default function HireEmployee({ onHire }) {
  const [selected, setSelected] = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  function handleConfirm() {
    if (!selected || confirmed) return;
    setConfirmed(true);
    Analytics.employeeHired(selected);
    setTimeout(() => onHire(selected), 600);
  }

  const selectedCandidate = candidates.find(c => c.id === selected);

  return (
    <div className="flex flex-col h-full bg-office-bg py-6 gap-4 overflow-hidden">

      <div className="text-center px-5">
        <h2 className="text-white font-bold text-xl">Tom found some candidates</h2>
        <p className="text-slate-400 text-sm mt-1">Both are Messengers. The choice is style.</p>
      </div>

      <p className="text-slate-600 text-xs text-center px-5 sm:hidden">
        Swipe to compare ›
      </p>

      <div
        className="flex gap-4 flex-1 min-h-0 overflow-x-auto scroll-smooth px-5 sm:overflow-x-visible"
        style={{
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
      >
        {candidates.map(c => {
          const isSelected = selected === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelected(c.id)}
              className={`
                btn-press flex-shrink-0 flex flex-col gap-3 text-left
                rounded-2xl p-4 border-2 transition-all duration-150
                w-[82vw] sm:w-auto sm:flex-1
                ${isSelected
                  ? 'border-amber-400 bg-amber-400/10'
                  : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'}
              `}
              style={{ scrollSnapAlign: 'start' }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center font-bold text-white text-xl"
                  style={{ backgroundColor: c.color, opacity: isSelected ? 1 : 0.85 }}
                >
                  {c.name[0]}
                </div>
                <div>
                  <div className={`font-bold text-base leading-tight ${isSelected ? 'text-amber-400' : 'text-white'}`}>
                    {c.name}
                  </div>
                  <div className="text-slate-500 text-xs">{c.role}</div>
                </div>
                {isSelected && (
                  <div className="ml-auto flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="text-amber-400 text-xs font-semibold">Selected</span>
                  </div>
                )}
              </div>

              <p className="text-slate-300 text-sm leading-relaxed">
                {c.description}
              </p>

              <div
                className="rounded-xl p-3 mt-auto"
                style={{ background: '#0f2035', border: '1px solid #1e3a5f' }}
              >
                <div className="text-green-400 text-xs font-bold mb-1">Strength</div>
                <div className="text-slate-300 text-sm leading-snug">{c.strength}</div>
              </div>

              <div
                className="rounded-xl p-3"
                style={{ background: '#1a1a0f', border: '1px solid #3a3010' }}
              >
                <div className="text-amber-500 text-xs font-bold mb-1">Watch out for</div>
                <div className="text-slate-400 text-sm leading-snug">{c.weakness}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="px-5">
        <button
          onClick={handleConfirm}
          disabled={!selected || confirmed}
          className={`
            btn-press w-full py-4 rounded-2xl
            font-bold text-lg transition-all duration-150
            ${selected && !confirmed
              ? 'bg-amber-500 hover:bg-amber-400 text-white'
              : 'bg-slate-800 text-slate-600 cursor-not-allowed'}
          `}
        >
          {confirmed
            ? 'Welcoming them...'
            : selected
            ? `Hire ${selectedCandidate?.name}`
            : 'Choose a candidate'}
        </button>
      </div>
    </div>
  );
}
