"use client";

import React from "react";

/**
 * Side-by-side E(r) and V(r) profiles for Conducting/Hollow vs Solid Non-Conducting Spheres.
 */
function ElectrostaticsSphereProfiles() {
  return (
    <div className="my-5 rounded-2xl border border-slate-200 dark:border-gray-800 bg-slate-50/70 dark:bg-gray-950/50 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Visual Reference • Spherical Charge Profiles (Radius R, Charge +Q)
        </p>
        <div className="flex items-center gap-4 text-xs font-medium text-gray-600 dark:text-gray-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-blue-600 dark:bg-blue-400 inline-block" />
            Conducting / Hollow
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-purple-600 dark:bg-purple-400 inline-block" />
            Solid Non-Conducting
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Graph 1: E vs r */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200/80 dark:border-gray-800 p-3">
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-200 mb-2 text-center">
            Electric Field E(r) vs Distance r
          </p>
          <svg viewBox="0 0 320 190" className="w-full h-auto" role="img" aria-label="Electric field E versus r graph for hollow and solid spheres">
            {/* Axes */}
            <line x1="40" y1="160" x2="300" y2="160" className="stroke-slate-400 dark:stroke-gray-600" strokeWidth="1.5" />
            <line x1="40" y1="160" x2="40" y2="18" className="stroke-slate-400 dark:stroke-gray-600" strokeWidth="1.5" />
            {/* R marker */}
            <line x1="130" y1="160" x2="130" y2="35" className="stroke-slate-300 dark:stroke-gray-700" strokeWidth="1" strokeDasharray="4 3" />
            <text x="130" y="176" textAnchor="middle" className="fill-slate-600 dark:fill-gray-400 text-[11px] font-semibold">R</text>
            <text x="36" y="175" textAnchor="end" className="fill-slate-500 dark:fill-gray-500 text-[10px]">0</text>
            <text x="304" y="164" className="fill-slate-600 dark:fill-gray-400 text-[11px] font-semibold">r</text>
            <text x="36" y="24" textAnchor="end" className="fill-slate-600 dark:fill-gray-400 text-[11px] font-semibold">E</text>

            {/* Peak E_max dashed line */}
            <line x1="40" y1="45" x2="130" y2="45" className="stroke-slate-300 dark:stroke-gray-700" strokeWidth="1" strokeDasharray="3 3" />
            <text x="35" y="48" textAnchor="end" className="fill-slate-600 dark:fill-gray-300 text-[10px] font-mono">kQ/R²</text>

            {/* Conducting/Hollow: E=0 for r<R, then jump to kQ/R^2 */}
            <line x1="40" y1="158.5" x2="130" y2="158.5" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2.5" />
            <circle cx="130" cy="158.5" r="3" className="fill-white dark:fill-gray-900 stroke-blue-600 dark:stroke-blue-400" strokeWidth="2" />

            {/* Solid Non-conducting: linear r<R */}
            <line x1="40" y1="160" x2="130" y2="45" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="2.5" />
            <circle cx="130" cy="45" r="3.5" className="fill-purple-600 dark:fill-purple-400" />

            {/* Shared 1/r^2 decay for r >= R */}
            <path d="M 130 45 Q 165 118 290 150" fill="none" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2.5" />
            <path d="M 130 45 Q 165 118 290 150" fill="none" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="1.5" strokeDasharray="5 4" />

            <text x="78" y="92" className="fill-purple-600 dark:fill-purple-400 text-[10px] font-semibold">E ∝ r</text>
            <text x="205" y="108" className="fill-blue-600 dark:fill-blue-400 text-[10px] font-semibold">E ∝ 1/r²</text>
            <text x="85" y="150" textAnchor="middle" className="fill-blue-600 dark:fill-blue-400 text-[10px] font-semibold">E = 0</text>
          </svg>
        </div>

        {/* Graph 2: V vs r */}
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200/80 dark:border-gray-800 p-3">
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-200 mb-2 text-center">
            Electric Potential V(r) vs Distance r
          </p>
          <svg viewBox="0 0 320 190" className="w-full h-auto" role="img" aria-label="Electric potential V versus r graph for hollow and solid spheres">
            {/* Axes */}
            <line x1="40" y1="160" x2="300" y2="160" className="stroke-slate-400 dark:stroke-gray-600" strokeWidth="1.5" />
            <line x1="40" y1="160" x2="40" y2="18" className="stroke-slate-400 dark:stroke-gray-600" strokeWidth="1.5" />
            {/* R marker */}
            <line x1="130" y1="160" x2="130" y2="30" className="stroke-slate-300 dark:stroke-gray-700" strokeWidth="1" strokeDasharray="4 3" />
            <text x="130" y="176" textAnchor="middle" className="fill-slate-600 dark:fill-gray-400 text-[11px] font-semibold">R</text>
            <text x="36" y="175" textAnchor="end" className="fill-slate-500 dark:fill-gray-500 text-[10px]">0</text>
            <text x="304" y="164" className="fill-slate-600 dark:fill-gray-400 text-[11px] font-semibold">r</text>
            <text x="36" y="24" textAnchor="end" className="fill-slate-600 dark:fill-gray-400 text-[11px] font-semibold">V</text>

            {/* V_surface and 1.5 V_surface markers */}
            <line x1="40" y1="75" x2="130" y2="75" className="stroke-slate-300 dark:stroke-gray-700" strokeWidth="1" strokeDasharray="3 3" />
            <text x="35" y="78" textAnchor="end" className="fill-slate-600 dark:fill-gray-300 text-[10px] font-mono">kQ/R</text>
            <text x="35" y="42" textAnchor="end" className="fill-purple-600 dark:fill-purple-400 text-[10px] font-mono">1.5 kQ/R</text>

            {/* Conducting/Hollow: flat inside */}
            <line x1="40" y1="75" x2="130" y2="75" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2.5" />

            {/* Solid Non-conducting: parabolic inside from 1.5 V_s down to V_s */}
            <path d="M 40 38 Q 88 38 130 75" fill="none" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="2.5" />
            <circle cx="40" cy="38" r="3" className="fill-purple-600 dark:fill-purple-400" />
            <circle cx="130" cy="75" r="3.5" className="fill-blue-600 dark:fill-blue-400" />

            {/* Shared 1/r decay for r >= R */}
            <path d="M 130 75 Q 185 128 290 146" fill="none" className="stroke-blue-600 dark:stroke-blue-400" strokeWidth="2.5" />
            <path d="M 130 75 Q 185 128 290 146" fill="none" className="stroke-purple-600 dark:stroke-purple-400" strokeWidth="1.5" strokeDasharray="5 4" />

            <text x="208" y="114" className="fill-blue-600 dark:fill-blue-400 text-[10px] font-semibold">V ∝ 1/r</text>
            <text x="85" y="88" textAnchor="middle" className="fill-blue-600 dark:fill-blue-400 text-[10px] font-semibold">V = const</text>
          </svg>
        </div>
      </div>
    </div>
  );
}

const DIAGRAM_REGISTRY = {
  "electrostatics-sphere-profiles": ElectrostaticsSphereProfiles,
};

export default function NoteDiagram({ id }) {
  const Component = DIAGRAM_REGISTRY[id];
  if (!Component) return null;
  return <Component />;
}
