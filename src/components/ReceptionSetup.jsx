import React, { useState } from 'react';

const DECISIONS = [
  {
    id:       'tone',
    question: 'How should we answer calls?',
    options: [
      { value: 'casual',       label: 'Friendly and casual',        desc: 'Warm, approachable. Callers feel at ease.' },
      { value: 'professional', label: 'Professional and polished',  desc: 'Sharp, credible. Callers feel confident.' },
    ],
  },
  {
    id:       'hours',
    question: 'What hours should we cover?',
    options: [
      { value: 'business',  label: 'Business hours only',              desc: '9am–5pm, Mon–Fri. Standard.' },
      { value: 'extended',  label: 'Extended hours including evenings', desc: '8am–8pm, including weekends.' },
    ],
  },
  {
    id:       'info',
    question: 'What info should we collect from callers?',
    options: [
      { value: 'basic', label: 'Just name and number',              desc: 'Quick. Low friction. Gets the essential.' },
      { value: 'full',  label: 'Name, number, and reason for calling', desc: 'More context. Better follow-ups.' },
    ],
  },
];

const LABEL_MAP = {
  casual:       'Casual',
  professional: 'Polished',
  business:     'Business hrs',
  extended:     'Extended hrs',
  basic:        'Name + #',
  full:         'Full info',
};

/**
 * Screen 4: Reception Setup View
 * Sequential decision cards → confirmation → Activate.
 *
 * Props:
 *   onComplete(config) — called with { tone, hours, info } when activated
 */
export default function ReceptionSetup({ onComplete }) {
  const [step, setStep]       = useState(0);   // 0-2 = decisions, 3 = confirm
  const [choices, setChoices] = useState({});
  const [selected, setSelected] = useState(null);

  const isConfirm = step === DECISIONS.length;

  function handleOptionSelect(value) {
    setSelected(value);
  }

  function handleNext() {
    if (selected === null) return;
    const decision = DECISIONS[step];
    const next = { ...choices, [decision.id]: selected };
    setChoices(next);
    setSelected(null);
    setStep(step + 1);
  }

  function handleActivate() {
    onComplete(choices);
  }

  // ── Confirmation screen ────────────────────────────────────────────────────
  if (isConfirm) {
    return (
      <div className="flex flex-col h-full bg-office-bg px-5 py-6 gap-5 overflow-hidden">
        <h2 className="text-white font-bold text-xl text-center">Your Reception</h2>

        <div
          className="rounded-2xl p-4 flex flex-col gap-3 mx-1"
          style={{ background: '#1a2038', border: '1px solid #2d3a5c' }}
        >
          {DECISIONS.map(d => (
            <div key={d.id} className="flex items-center justify-between">
              <span className="text-slate-400 text-sm">{d.question}</span>
              <span className="text-amber-400 text-sm font-semibold ml-3 text-right">
                {LABEL_MAP[choices[d.id]] ?? choices[d.id]}
              </span>
            </div>
          ))}
        </div>

        {/* Visual preview badge */}
        <div className="flex items-center justify-center gap-2 flex-wrap px-2">
          {Object.values(choices).map((v, i) => (
            <span
              key={i}
              className="px-3 py-1 rounded-full text-xs font-medium text-slate-300"
              style={{ background: '#0ea5e920', border: '1px solid #0ea5e960' }}
            >
              {LABEL_MAP[v] ?? v}
            </span>
          ))}
        </div>

        <div className="flex-1" />

        <button
          onClick={handleActivate}
          className="
            btn-press w-full py-4 rounded-2xl
            bg-sky-500 hover:bg-sky-400 active:bg-sky-600
            text-white font-bold text-lg
            transition-colors duration-150
          "
        >
          Activate Reception
        </button>
      </div>
    );
  }

  // ── Decision card ──────────────────────────────────────────────────────────
  const decision = DECISIONS[step];

  return (
    <div className="flex flex-col h-full bg-office-bg px-5 py-6 gap-4 overflow-hidden">
      {/* Title + progress */}
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-white font-bold text-xl">Set Up Reception</h2>
        <div className="flex gap-2">
          {DECISIONS.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                i < step ? 'bg-amber-400'
                : i === step ? 'bg-sky-400'
                : 'bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Question */}
      <p className="text-slate-300 text-base font-medium text-center px-2">
        {decision.question}
      </p>

      {/* Option cards */}
      <div className="flex flex-col gap-3 flex-1">
        {decision.options.map(opt => {
          const isSelected = selected === opt.value;
          return (
            <button
              key={opt.value}
              onClick={() => handleOptionSelect(opt.value)}
              className={`
                btn-press flex flex-col gap-1 text-left
                w-full p-4 rounded-2xl
                border-2 transition-all duration-150
                ${isSelected
                  ? 'border-amber-400 bg-amber-400/10'
                  : 'border-slate-700 bg-slate-800/40 hover:border-slate-500'}
              `}
            >
              <span className={`font-semibold text-base ${isSelected ? 'text-amber-400' : 'text-white'}`}>
                {opt.label}
              </span>
              <span className="text-slate-400 text-sm leading-snug">{opt.desc}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1" />

      {/* Next button */}
      <button
        onClick={handleNext}
        disabled={selected === null}
        className={`
          btn-press w-full py-4 rounded-2xl
          font-bold text-lg transition-all duration-150
          ${selected !== null
            ? 'bg-amber-500 hover:bg-amber-400 text-white'
            : 'bg-slate-800 text-slate-600 cursor-not-allowed'}
        `}
      >
        {step < DECISIONS.length - 1 ? 'Next →' : 'Review Choices →'}
      </button>
    </div>
  );
}
