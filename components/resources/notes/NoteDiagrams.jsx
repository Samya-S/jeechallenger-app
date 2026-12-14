"use client";

import React from "react";

const LEGEND_COLORS = {
  blue: "bg-blue-600 dark:bg-blue-400",
  purple: "bg-purple-600 dark:bg-purple-400",
  rose: "bg-rose-600 dark:bg-rose-400",
  emerald: "bg-emerald-600 dark:bg-emerald-400",
  amber: "bg-amber-500 dark:bg-amber-400",
  slate: "bg-slate-500 dark:bg-slate-400",
};

/**
 * Pure UI shell for backend-supplied SVG diagram specs (note.diagrams[id]).
 * All SVG definitions live privately in jeechallenger-backend.
 */
export default function NoteDiagram({ spec }) {
  if (!spec || !Array.isArray(spec.panels) || spec.panels.length === 0) {
    return null;
  }

  const isSingle = spec.panels.length === 1;

  return (
    <div className="jc-note-diag my-5 rounded-2xl border border-slate-200 dark:border-gray-800 bg-slate-50/70 dark:bg-gray-950/50 p-4 sm:p-5">
      <style>{`
        .jc-note-diag {
          --diag-axis: #94a3b8;
          --diag-grid: #cbd5e1;
          --diag-text: #475569;
          --diag-muted: #64748b;
          --diag-surface: #ffffff;
          --diag-blue: #2563eb;
          --diag-blue-tint: rgba(59, 130, 246, 0.15);
          --diag-purple: #9333ea;
          --diag-rose: #e11d48;
          --diag-emerald: #059669;
          --diag-amber: #f59e0b;
        }
        .dark .jc-note-diag {
          --diag-axis: #4b5563;
          --diag-grid: #374151;
          --diag-text: #d1d5db;
          --diag-muted: #9ca3af;
          --diag-surface: #111827;
          --diag-blue: #60a5fa;
          --diag-blue-tint: rgba(96, 165, 250, 0.18);
          --diag-purple: #c084fc;
          --diag-rose: #fb7185;
          --diag-emerald: #34d399;
          --diag-amber: #fbbf24;
        }
      `}</style>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {spec.title}
        </p>
        {Array.isArray(spec.legend) && spec.legend.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-600 dark:text-gray-300">
            {spec.legend.map((item) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                <span
                  className={`w-3 h-0.5 inline-block ${
                    LEGEND_COLORS[item.color] || LEGEND_COLORS.slate
                  }`}
                />
                {item.label}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className={isSingle ? "max-w-md mx-auto" : "grid grid-cols-1 md:grid-cols-2 gap-4"}>
        {spec.panels.map((panel, idx) => (
          <div
            key={panel.caption || idx}
            className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200/80 dark:border-gray-800 p-3"
          >
            {panel.caption && (
              <p className="text-xs font-semibold text-gray-700 dark:text-gray-200 mb-2 text-center">
                {panel.caption}
              </p>
            )}
            <div dangerouslySetInnerHTML={{ __html: panel.svg }} />
          </div>
        ))}
      </div>
    </div>
  );
}
