"use client";

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, FileSpreadsheet, Lock } from 'lucide-react';
import EffortMeter from './EffortMeter';

function formatExamScope(scope) {
  if (scope === 'JEE_MAIN') return 'Main';
  if (scope === 'JEE_ADVANCED') return 'Adv';
  if (scope === 'ARCHIVE') return 'Archive';
  return scope;
}

const THEME_MAP = {
  blue: {
    label: 'Physics',
    iconBox: 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400',
    btn: 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300',
    cardBorder: 'border-blue-200 dark:border-blue-800/70 hover:border-blue-500 dark:hover:border-blue-500',
    chBadge: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50',
    scopeBadge: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300',
    scopeMuted: 'bg-blue-50/70 dark:bg-blue-950/30 text-blue-700/80 dark:text-blue-300/80',
    titleHover: 'group-hover:text-blue-600 dark:group-hover:text-blue-400',
    ctaText: 'text-blue-600 dark:text-blue-400',
  },
  green: {
    label: 'Chemistry',
    iconBox: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
    btn: 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300',
    cardBorder: 'border-emerald-200 dark:border-emerald-800/70 hover:border-emerald-500 dark:hover:border-emerald-500',
    chBadge: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50',
    scopeBadge: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
    scopeMuted: 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700/80 dark:text-emerald-300/80',
    titleHover: 'group-hover:text-emerald-600 dark:group-hover:text-emerald-400',
    ctaText: 'text-emerald-600 dark:text-emerald-400',
  },
  purple: {
    label: 'Mathematics',
    iconBox: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400',
    btn: 'bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/50 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300',
    cardBorder: 'border-purple-200 dark:border-purple-800/70 hover:border-purple-500 dark:hover:border-purple-500',
    chBadge: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/50',
    scopeBadge: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300',
    scopeMuted: 'bg-purple-50/70 dark:bg-purple-950/30 text-purple-700/80 dark:text-purple-300/80',
    titleHover: 'group-hover:text-purple-600 dark:group-hover:text-purple-400',
    ctaText: 'text-purple-600 dark:text-purple-400',
  },
};

export default function SubjectNotesGrid({
  subject = 'physics',
  colorTheme = 'blue',
  formulaChapters = [],
  publishedNotes = [],
  syllabus = null,
}) {
  const [showArchived, setShowArchived] = useState(false);
  const theme = THEME_MAP[colorTheme] || THEME_MAP.blue;

  const { activeChapters, archivedCount, publishedActiveCount, noteByChapterId, noteByChapterName, metaByChapterId } =
    useMemo(() => {
      const nById = new Map(
        publishedNotes.filter((n) => n.chapter_id).map((n) => [n.chapter_id, n])
      );
      const nByName = new Map(
        publishedNotes.map((n) => [n.chapter.toLowerCase(), n])
      );
      const mById = new Map(
        Array.isArray(syllabus?.chapters)
          ? syllabus.chapters.map((c) => [c.id, c])
          : []
      );

      let archived = 0;
      let pubActive = 0;
      const active = [];
      for (const item of formulaChapters) {
        const meta = item.chapter_id ? mById.get(item.chapter_id) : null;
        if (meta?.exam_scope?.includes('ARCHIVE')) {
          archived++;
        } else {
          active.push(item);
          const hasNote =
            (item.chapter_id && nById.has(item.chapter_id)) ||
            nByName.has(item.chapter.toLowerCase());
          if (hasNote) pubActive++;
        }
      }

      return {
        activeChapters: active,
        archivedCount: archived,
        publishedActiveCount: pubActive,
        noteByChapterId: nById,
        noteByChapterName: nByName,
        metaByChapterId: mById,
      };
    }, [formulaChapters, publishedNotes, syllabus]);

  const visibleChapters = showArchived ? formulaChapters : activeChapters;
  const displayPublished = showArchived ? publishedNotes.length : publishedActiveCount;
  const displayTotal = visibleChapters.length;

  return (
    <section className="py-12 sm:py-16">
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm p-4 sm:p-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${theme.iconBox}`}>
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
              {theme.label} Chapter Study Notes
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {displayPublished < displayTotal
                ? `${displayPublished} of ${displayTotal} ${showArchived ? 'chapters' : 'active chapters'} published`
                : `${displayTotal} ${showArchived ? 'chapters' : 'active chapters'}`}{' '}
              • Concise revision sheets, graphs &amp; exam traps
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {archivedCount > 0 && (
            <button
              type="button"
              onClick={() => setShowArchived((prev) => !prev)}
              aria-pressed={showArchived}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                showArchived
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-gray-900 dark:border-white'
                  : 'bg-slate-50 hover:bg-slate-100 text-gray-600 border-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-300 dark:border-gray-700'
              }`}
            >
              {showArchived ? `Hide Archived (${archivedCount})` : `Show Archived (${archivedCount})`}
            </button>
          )}

          <Link
            href={`/${subject}/formulas`}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${theme.btn}`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Open Formula Sheets</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {visibleChapters.map((item, idx) => {
          const note =
            (item.chapter_id && noteByChapterId.get(item.chapter_id)) ||
            noteByChapterName.get(item.chapter.toLowerCase());
          const meta = item.chapter_id ? metaByChapterId.get(item.chapter_id) : null;
          const chapterNum = String(idx + 1).padStart(2, '0');

          if (note) {
            return (
              <Link
                key={item.chapter}
                href={`/${subject}/notes/${note.slug}`}
                prefetch={false}
                className={`group bg-white dark:bg-gray-900 rounded-2xl border p-5 shadow-sm hover:shadow-xl transition-all duration-200 flex flex-col justify-between ${theme.cardBorder}`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-lg ${theme.chBadge}`}>
                      CH {chapterNum}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {meta?.unit && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                          {meta.unit}
                        </span>
                      )}
                      {Array.isArray(meta?.exam_scope) &&
                        meta.exam_scope.map((s) => (
                          <span
                            key={s}
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${theme.scopeBadge}`}
                          >
                            {formatExamScope(s)}
                          </span>
                        ))}
                    </div>
                  </div>
                  <h3 className={`text-lg font-bold text-gray-900 dark:text-white mb-1.5 transition-colors ${theme.titleHover}`}>
                    {note.chapter}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed line-clamp-3">
                    {note.summary}
                  </p>
                </div>

                <div className={`mt-5 pt-3.5 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between text-xs sm:text-sm font-semibold ${theme.ctaText}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <span>Open Revision Notes</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                    <EffortMeter weight={meta?.effort_weight} variant="card" />
                  </span>
                </div>
              </Link>
            );
          }

          return (
            <div
              key={item.chapter}
              className="bg-white/60 dark:bg-gray-900/50 rounded-2xl border border-slate-200/80 dark:border-gray-800/80 p-5 flex flex-col justify-between opacity-80"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-mono font-semibold text-gray-500 dark:text-gray-400 bg-slate-100 dark:bg-gray-800 px-2.5 py-1 rounded-lg">
                    CH {chapterNum}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {meta?.unit && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                        {meta.unit}
                      </span>
                    )}
                    {Array.isArray(meta?.exam_scope) &&
                      meta.exam_scope.map((s) => (
                        <span
                          key={s}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${theme.scopeMuted}`}
                        >
                          {formatExamScope(s)}
                        </span>
                      ))}
                  </div>
                </div>
                <h3 className="text-base font-bold text-gray-800 dark:text-gray-200 mb-1.5">
                  {item.chapter}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {item.formulas.length} formulas available in Formula Sheets.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-gray-800/80 flex items-center justify-between text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                <span className="inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Coming Soon
                </span>
                <EffortMeter weight={meta?.effort_weight} variant="card" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
