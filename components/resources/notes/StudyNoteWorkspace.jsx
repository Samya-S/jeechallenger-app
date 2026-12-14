"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Calculator, List } from "lucide-react";
import { useTableOfContents } from "@/app/(read-more)/blog/hooks/useTableOfContents";
import { useActiveHeading } from "@/app/(read-more)/blog/hooks/useActiveHeading";
import { MobileTOC } from "@/app/(read-more)/blog/components/TableOfContents";

const WORKSPACE_ACCENTS = {
  physics: {
    icon: "text-blue-600 dark:text-blue-400",
    tocActive: "text-blue-600 dark:text-blue-400 font-semibold bg-blue-50 dark:bg-blue-900/30 border-l-4 border-blue-600 dark:border-blue-400",
    tocHover: "hover:text-blue-600 dark:hover:text-blue-400",
    primaryBtn: "bg-blue-600 hover:bg-blue-700",
    tagHover: "hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-950/50 dark:hover:text-blue-300",
  },
  chemistry: {
    icon: "text-emerald-600 dark:text-emerald-400",
    tocActive: "text-emerald-600 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-900/30 border-l-4 border-emerald-600 dark:border-emerald-400",
    tocHover: "hover:text-emerald-600 dark:hover:text-emerald-400",
    primaryBtn: "bg-emerald-600 hover:bg-emerald-700",
    tagHover: "hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300",
  },
  mathematics: {
    icon: "text-purple-600 dark:text-purple-400",
    tocActive: "text-purple-600 dark:text-purple-400 font-semibold bg-purple-50 dark:bg-purple-900/30 border-l-4 border-purple-600 dark:border-purple-400",
    tocHover: "hover:text-purple-600 dark:hover:text-purple-400",
    primaryBtn: "bg-purple-600 hover:bg-purple-700",
    tagHover: "hover:bg-purple-50 hover:text-purple-700 dark:hover:bg-purple-950/50 dark:hover:text-purple-300",
  },
};

/**
 * Interactive 2-column Study Workspace:
 * - Mobile: Inline TOC toggle + floating "Contents" pill + slide-up drawer (reuses MobileTOC)
 * - Desktop: Sticky left TOC with scroll-spy + smooth scroll + Study Actions
 * - Main Pane: Compact Study Sheet with custom scrollbars on math & tables
 */
export default function StudyNoteWorkspace({
  subject = "Physics",
  subjectPath = "/physics",
  chapter,
  chapterId = "",
  chapterTags = [],
  content = "",
  children,
}) {
  const [showMobileTOC, setShowMobileTOC] = useState(false);
  const tableOfContents = useTableOfContents(content);
  const { activeHeading, handleClick } = useActiveHeading(tableOfContents);
  const accent = WORKSPACE_ACCENTS[String(subject).toLowerCase()] || WORKSPACE_ACCENTS.physics;

  const pyqParams = new URLSearchParams({
    subject,
  });
  if (chapterId) {
    pyqParams.set("chapter_id", chapterId);
  }
  const formulaHref = chapterId
    ? `${subjectPath}/formulas?chapter_id=${encodeURIComponent(chapterId)}`
    : `${subjectPath}/formulas`;

  const studyActionsCard = (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-sm p-4 space-y-2.5">
      <Link
        href={`/previous-year-questions?${pyqParams.toString()}`}
        className={`w-full inline-flex items-center justify-between px-3.5 py-2.5 rounded-xl ${accent.primaryBtn} text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors`}
      >
        <span>Practice Chapter PYQs</span>
        <ArrowUpRight className="w-4 h-4 shrink-0" />
      </Link>

      <Link
        href={formulaHref}
        className="w-full inline-flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs sm:text-sm font-medium transition-colors"
      >
        <span className="inline-flex items-center gap-2">
          <Calculator className={`w-3.5 h-3.5 ${accent.icon}`} />
          {subject} Formula Sheets
        </span>
        <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
      </Link>

      <Link
        href={subjectPath}
        className={`w-full inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-gray-600 dark:text-gray-400 ${accent.tocHover} text-xs font-semibold transition-colors`}
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>All {subject} Notes</span>
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Mobile Inline TOC + Floating Bottom-Right "Contents" Pill + Bottom Sheet */}
      <MobileTOC
        tableOfContents={tableOfContents}
        activeHeading={activeHeading}
        showTOC={showMobileTOC}
        setShowTOC={setShowMobileTOC}
        handleClick={handleClick}
      />

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        {/* Desktop Sticky Left Sidebar */}
        <aside className="hidden lg:block w-64 xl:w-72 shrink-0 sticky top-24 space-y-4">
          {tableOfContents.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] ring-1 ring-black/[0.03] dark:ring-white/[0.06] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-gray-800 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200">
                <List className={`w-4 h-4 ${accent.icon}`} />
                <span>In This Chapter</span>
              </div>
              <nav
                id="desktop-toc"
                className="p-4 space-y-1 max-h-[calc(100vh-18rem)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 text-left"
              >
                {tableOfContents.map((heading) => {
                  const isActive = activeHeading === heading.id;
                  return (
                    <a
                      key={heading.id}
                      href={`#${heading.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleClick(heading.id);
                        window.history.pushState(null, "", `#${heading.id}`);
                        document.getElementById(heading.id)?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`block py-2 px-3 text-xs sm:text-sm transition-all rounded-lg ${
                        heading.level === 3 ? "pl-6" : ""
                      } ${
                        isActive
                          ? accent.tocActive
                          : `text-gray-600 dark:text-gray-400 ${accent.tocHover} hover:bg-gray-50 dark:hover:bg-gray-800/60`
                      }`}
                    >
                      {heading.text}
                    </a>
                  );
                })}
              </nav>
            </div>
          )}

          {/* Study Actions */}
          {studyActionsCard}
        </aside>

        {/* Main Study Sheet */}
        <main className="flex-1 min-w-0 w-full">
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] border border-slate-200 dark:border-gray-800 ring-1 ring-black/[0.03] dark:ring-white/[0.06] p-5 sm:p-8">
            {/* KaTeX display math overflow protection with custom scrollbar */}
            <div className="[&_.katex-display]:overflow-x-auto [&_.katex-display]:custom-scrollbar [&_.katex-display]:py-2">
              {children}
            </div>

            {chapterTags.length > 0 && (
              <div className="mt-8 pt-5 border-t border-slate-100 dark:border-gray-800">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2.5">
                  Syllabus Concepts Covered — Practice by Topic
                </p>
                <div className="flex flex-wrap gap-2">
                  {chapterTags.map((tag) => {
                    const tagParams = new URLSearchParams({ subject });
                    if (chapterId) tagParams.set("chapter_id", chapterId);
                    tagParams.set("tag_id", tag.id);
                    return (
                      <Link
                        key={tag.id}
                        href={`/previous-year-questions?${tagParams.toString()}`}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 ${accent.tagHover} border border-slate-200/80 dark:border-gray-700 transition-colors`}
                      >
                        <span>{tag.name}</span>
                        <ArrowUpRight className="w-3 h-3 opacity-60" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Study Actions (at bottom since desktop sidebar is hidden below lg) */}
          <div className="lg:hidden mt-6">
            {studyActionsCard}
          </div>
        </main>
      </div>
    </div>
  );
}
