"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "@/components/AuthProvider";
import { FileText, Clock, Award, ArrowUpRight, CheckCircle, ChevronLeft, ChevronRight, Timer, LogIn } from "lucide-react";
import { getExamBadgeColor } from "@/utils/pyq-helpers";
import MockTestConfirmModal from "@/components/modals/MockTestConfirmModal";

export default function PYQPapersList({
  filters,
  setTotalPapersCount,
  setPapersLoading,
  page: parentPage,
  setPage: parentSetPage,
}) {
  const { data: session } = useSession();
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [localPage, setLocalPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedMockPaper, setSelectedMockPaper] = useState(null);
  const limit = 12;

  const page = parentPage !== undefined ? parentPage : localPage;
  const setPage = parentSetPage || setLocalPage;

  // Reset to page 1 whenever filters change (safety fallback)
  const prevFiltersRef = React.useRef({ examType: filters.examType, year: filters.year });
  useEffect(() => {
    if (
      prevFiltersRef.current.examType !== filters.examType ||
      prevFiltersRef.current.year !== filters.year
    ) {
      prevFiltersRef.current = { examType: filters.examType, year: filters.year };
      setPage(1);
    }
  }, [filters.examType, filters.year, setPage]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    if (setPapersLoading) setPapersLoading(true);
    const params = new URLSearchParams();
    if (filters.examType && filters.examType !== "ALL") params.set("exam_type", filters.examType);
    if (filters.year && filters.year !== "All") params.set("exam_year", filters.year);
    params.set("page", String(page));
    params.set("limit", String(limit));

    fetch(`/api/pyqs/papers?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        const list = data.data || data.papers || [];
        setPapers(list);
        if (data.meta) {
          setTotalPages(data.meta.total_pages || 1);
          if (setTotalPapersCount) setTotalPapersCount(data.meta.total || 0);
        } else {
          setTotalPages(1);
          if (setTotalPapersCount) setTotalPapersCount(list.length);
        }
        setLoading(false);
        if (setPapersLoading) setPapersLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching papers:", err);
        setPapers([]);
        setTotalPages(1);
        if (setTotalPapersCount) setTotalPapersCount(0);
        setLoading(false);
        if (setPapersLoading) setPapersLoading(false);
      });
  }, [filters.examType, filters.year, page, limit, setPapersLoading, setTotalPapersCount]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div key={n} className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-slate-200 dark:border-gray-800 shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] ring-1 ring-black/[0.03] dark:ring-white/[0.06] space-y-4 animate-pulse">
            <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
            <div className="h-10 bg-gray-200 dark:bg-gray-800 rounded-xl"></div>
          </div>
        ))}
      </div>
    );
  }

  if (papers.length === 0) {
    return (
      <div className="text-center py-16 bg-white dark:bg-gray-900 rounded-3xl border border-slate-200 dark:border-gray-800 p-8 shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] ring-1 ring-black/[0.03] dark:ring-white/[0.06]">
        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Papers Found</h3>
        <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto">
          No published question papers match your selected filters. Try choosing a different year or exam type.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {papers.map((paper) => {
          const totalQuestions = paper.sections?.reduce((sum, s) => sum + (s.total_questions || 0), 0) || 90;

          return (
            <div
              key={paper._id || paper.slug}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] border border-slate-200 dark:border-gray-800 ring-1 ring-black/[0.03] dark:ring-white/[0.06] p-6 flex flex-col justify-between hover:shadow-xl transition-all"
            >
              <div className="space-y-4">
                {/* Badges */}
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-3 py-1 text-xs font-bold rounded-lg border ${getExamBadgeColor(paper.exam_type)}`}>
                    {paper.exam_type === "JEE_ADVANCED" ? "JEE Advanced" : "JEE Main"}
                  </span>
                  <span className="px-2.5 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg">
                    {paper.exam_year}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-snug line-clamp-2">
                  {paper.title || paper.paper_id?.replace(/_/g, " ")}
                </h3>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-600 dark:text-gray-400">
                  <div className="flex items-center justify-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-orange-500" />
                    <span>{paper.duration_minutes || 180}m</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{paper.total_marks || 300} Marks</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-500" />
                    <span>{totalQuestions} Qs</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-6 space-y-2">
                <Link
                  href={`/paper/${paper.slug}`}
                  prefetch={false}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-bold bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-md hover:from-orange-700 hover:to-red-700 transition-all cursor-pointer"
                >
                  <span>View Complete Paper</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                {session?.user ? (
                  <button
                    type="button"
                    onClick={() => setSelectedMockPaper(paper)}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <Timer className="w-3.5 h-3.5 text-blue-500" />
                    <span>Attempt Timed Mock Test</span>
                  </button>
                ) : (
                  <Link
                    href={`/login?callbackUrl=/mock-test/${paper.slug}`}
                    prefetch={false}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-blue-500" />
                    <span>Sign In to Attempt Mock Test</span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => {
              const newPage = Math.max(1, page - 1);
              setPage(newPage);
              window.scrollTo({ top: 300, behavior: "smooth" });
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-400 tabular-nums">
            Page <strong className="font-bold text-gray-900 dark:text-white">{Number(page || 1).toLocaleString("en-IN")}</strong> of{" "}
            <strong className="font-bold text-gray-900 dark:text-white">{Number(totalPages || 1).toLocaleString("en-IN")}</strong>
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => {
              const newPage = Math.min(totalPages, page + 1);
              setPage(newPage);
              window.scrollTo({ top: 300, behavior: "smooth" });
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Mock Test Confirmation Modal */}
      <MockTestConfirmModal
        isOpen={Boolean(selectedMockPaper)}
        onClose={() => setSelectedMockPaper(null)}
        paper={selectedMockPaper}
      />
    </div>
  );
}
