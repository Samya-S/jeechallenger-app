"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { BookOpen, ChevronLeft, ChevronRight, HelpCircle, Sparkles } from "lucide-react";

import Breadcrumbs from "@/components/common/Breadcrumbs";
import PYQFilterBar from "@/components/resources/pyqs/PYQFilterBar";
import PYQQuestionCard from "@/components/resources/pyqs/PYQQuestionCard";
import PYQPapersList from "@/components/resources/pyqs/PYQPapersList";

const ScrollToTopButton = dynamic(() => import("@/components/ui/ScrollToTopButton"), {
  ssr: false,
});

function PreviousYearQuestionsContent({ taxonomy }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  // Read initial filter values from URL (strict v2 chapter_id & tag_ids)
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "practice"); // "practice" | "papers"
  const [filters, setFilters] = useState({
    subject: searchParams.get("subject") || "ALL",
    chapterId: searchParams.get("chapter_id") || "ALL",
    examType: searchParams.get("exam_type") || "ALL",
    year: searchParams.get("year") || "All",
    difficulty: searchParams.get("difficulty") || "ALL",
    questionType: searchParams.get("question_type") || "ALL",
    search: searchParams.get("search") || "",
    tagId: searchParams.get("tag_ids") || "",
  });

  const [availableYears, setAvailableYears] = useState(["All", "2026", "2025", "2024"]);
  const initialPage = parseInt(searchParams.get("page") || "1", 10);
  const [page, setPage] = useState(Number.isInteger(initialPage) && initialPage > 0 ? initialPage : 1);
  const [limit] = useState(15);
  const [questions, setQuestions] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [papersLoading, setPapersLoading] = useState(true);
  const [totalPapersCount, setTotalPapersCount] = useState(0);

  // Fetch available years dynamically from dedicated years endpoint
  useEffect(() => {
    fetch("/api/pyqs/papers/years")
      .then((res) => res.json())
      .then((data) => {
        const list = data.data || [];
        if (list.length > 0) {
          const sorted = list.map(String).sort((a, b) => Number(b) - Number(a));
          setAvailableYears(["All", ...sorted]);
        }
      })
      .catch((err) => console.error("Error fetching available years:", err));
  }, []);

  // Sync URL query params with active filters in useEffect
  const isInitialMount = React.useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const params = new URLSearchParams();
    if (activeTab && activeTab !== "practice") params.set("tab", activeTab);

    if (activeTab === "papers") {
      if (filters.examType && filters.examType !== "ALL") params.set("exam_type", filters.examType);
      if (filters.year && filters.year !== "All") params.set("year", filters.year);
      if (page > 1) params.set("page", String(page));
    } else {
      if (filters.subject && filters.subject !== "ALL") params.set("subject", filters.subject);
      if (filters.chapterId && filters.chapterId !== "ALL") params.set("chapter_id", filters.chapterId);
      if (filters.examType && filters.examType !== "ALL") params.set("exam_type", filters.examType);
      if (filters.year && filters.year !== "All") params.set("year", filters.year);
      if (filters.difficulty && filters.difficulty !== "ALL") params.set("difficulty", filters.difficulty);
      if (filters.questionType && filters.questionType !== "ALL") params.set("question_type", filters.questionType);
      if (filters.search) params.set("search", filters.search);
      if (filters.tagId) params.set("tag_ids", filters.tagId);
      if (page > 1) params.set("page", String(page));
    }

    const query = params.toString();
    const targetUrl = query ? `${pathname}?${query}` : pathname;
    window.history.replaceState(null, "", targetUrl);
  }, [filters, page, activeTab, pathname]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => {
      const updated = { ...prev, [key]: value };
      if (key === "subject") {
        updated.chapterId = "ALL"; // reset chapter atomically with subject change
        updated.tagId = "";        // reset tag when subject changes
      }
      return updated;
    });
    setPage(1); // reset to page 1 on filter change
  };

  const handleResetFilters = () => {
    setFilters({
      subject: "ALL",
      chapterId: "ALL",
      examType: "ALL",
      year: "All",
      difficulty: "ALL",
      questionType: "ALL",
      search: "",
      tagId: "",
    });
    setPage(1);
  };

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setPage(1);
  };

  // Fetch questions from backend
  useEffect(() => {
    if (activeTab !== "practice") return;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.subject !== "ALL") params.set("subject", filters.subject);
    if (filters.chapterId !== "ALL") params.set("chapter_id", filters.chapterId);
    if (filters.examType !== "ALL") params.set("exam_type", filters.examType);
    if (filters.year !== "All") params.set("exam_year", filters.year);
    if (filters.difficulty !== "ALL") params.set("difficulty", filters.difficulty);
    if (filters.questionType !== "ALL") params.set("question_type", filters.questionType);
    if (filters.search) params.set("search", filters.search);
    if (filters.tagId) params.set("tag_ids", filters.tagId);
    params.set("page", String(page));
    params.set("limit", String(limit));

    fetch(`/api/pyqs/questions?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        const list = data.data || [];
        setQuestions(list);
        if (data.meta) {
          setTotalCount(data.meta.total || 0);
          setTotalPages(data.meta.total_pages || 1);
        } else {
          setTotalCount(list.length);
          setTotalPages(1);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching PYQs:", err);
        setQuestions([]);
        setTotalCount(0);
        setTotalPages(1);
        setLoading(false);
      });
  }, [filters, page, limit, activeTab]);

  return (
    <div className="min-h-screen text-gray-900 dark:text-gray-100">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-orange-600 via-orange-700 to-red-700 dark:from-orange-950 dark:via-orange-900 dark:to-red-950 pb-20 pt-4">
        <Breadcrumbs
          crumbs={[
            { label: "Resources", href: "/resources" },
            { label: "Previous Year Questions", href: "/previous-year-questions" },
          ]}
          hasBanner={true}
          className="pb-12"
        />
        <div className="flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="text-5xl md:text-7xl font-bold mb-4 drop-shadow-lg animate-fade-in">
              Previous Year Questions
            </h1>
            <p className="text-xl md:text-2xl font-medium max-w-2xl mx-auto drop-shadow-md animate-fade-in-delay">
              Master JEE Main & Advanced with verified chapter-wise practice questions and official shift papers
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Continuous Upload Notice Banner */}
        <div className="mb-6 px-4 py-3 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-900 dark:text-orange-200 text-xs sm:text-sm font-medium flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 shrink-0 text-orange-600 dark:text-orange-400" />
            <span>
              <strong>Note:</strong> We are currently processing and uploading the full archive of verified JEE questions and shift papers. More questions and solutions will be available soon as they finish processing!
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <PYQFilterBar
          taxonomy={taxonomy}
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          totalCount={activeTab === "practice" ? totalCount : totalPapersCount}
          loading={activeTab === "practice" ? loading : papersLoading}
          availableYears={availableYears}
        />

        {/* Tab 1: Chapter-Wise Practice Feed */}
        {activeTab === "practice" && (
          <div>
            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="bg-white dark:bg-gray-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-gray-800 shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] space-y-4 animate-pulse"
                  >
                    <div className="flex gap-2">
                      <div className="w-12 h-6 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
                      <div className="w-24 h-6 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
                    </div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-full"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-800 rounded w-4/5"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4">
                      <div className="h-12 bg-gray-100 dark:bg-gray-800/60 rounded-xl"></div>
                      <div className="h-12 bg-gray-100 dark:bg-gray-800/60 rounded-xl"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : questions.length === 0 ? (
              <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-3xl border border-slate-200 dark:border-gray-800 p-8 shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
                <HelpCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Questions Found</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm max-w-md mx-auto mb-6">
                  No previous year questions match your selected filters. Try broadening your chapter, year, or difficulty criteria.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-6 py-2.5 rounded-xl text-sm font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-md transition-all cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {questions.map((q, idx) => (
                  <PYQQuestionCard
                    key={q._id}
                    question={q}
                    practiceIndex={(page - 1) * limit + idx + 1}
                    solutionBehavior="page"
                  />
                ))}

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
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Full Shift Papers List */}
        {activeTab === "papers" && (
          <PYQPapersList
            filters={filters}
            setTotalPapersCount={setTotalPapersCount}
            setPapersLoading={setPapersLoading}
            page={page}
            setPage={setPage}
          />
        )}
      </div>

      {/* Floating Scroll to Top */}
      <ScrollToTopButton
        gradientColors="from-orange-600 to-red-600"
        hoverColors="hover:from-orange-700 hover:to-red-700"
      />
    </div>
  );
}

export default function PreviousYearQuestionsComponent({ taxonomy }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center p-8 text-gray-500">
          Loading Question Bank...
        </div>
      }
    >
      <PreviousYearQuestionsContent taxonomy={taxonomy} />
    </Suspense>
  );
}