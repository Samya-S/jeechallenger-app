import React from 'react';

export const EFFORT_CONFIG = {
  1: {
    label: 'Light',
    cardFill: 'bg-emerald-500 dark:bg-emerald-400',
    heroFill: 'bg-emerald-300',
  },
  2: {
    label: 'Moderate',
    cardFill: 'bg-sky-500 dark:bg-sky-400',
    heroFill: 'bg-sky-300',
  },
  3: {
    label: 'Heavy',
    cardFill: 'bg-amber-500 dark:bg-amber-400',
    heroFill: 'bg-amber-300',
  },
  4: {
    label: 'Extensive',
    cardFill: 'bg-rose-500 dark:bg-rose-400',
    heroFill: 'bg-rose-300',
  },
};

/**
 * Displays chapter effort_weight (1-4) with a semantic label, 4-bar meter, and level-based color.
 */
export default function EffortMeter({ weight, variant = 'card' }) {
  if (typeof weight !== 'number') return null;

  const config = EFFORT_CONFIG[weight] || {
    label: String(weight),
    cardFill: 'bg-blue-600 dark:bg-blue-400',
    heroFill: 'bg-amber-300',
  };
  const isHero = variant === 'hero';
  const activeFill = isHero ? config.heroFill : config.cardFill;
  const inactiveFill = isHero ? 'bg-white/25' : 'bg-slate-200 dark:bg-gray-700';

  return (
    <span
      className="inline-flex items-center gap-1.5"
      title={`Chapter effort weight: ${weight} out of 4`}
    >
      <span>Effort: {config.label}</span>
      <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
        {[1, 2, 3, 4].map((level) => {
          const heightClass =
            level === 1 ? 'h-1.5' : level === 2 ? 'h-2' : level === 3 ? 'h-2.5' : 'h-3';

          return (
            <span
              key={level}
              className={`w-1 rounded-full ${heightClass} ${
                level <= weight ? activeFill : inactiveFill
              }`}
            />
          );
        })}
      </span>
    </span>
  );
}
