"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { 
  ArrowLeft, 
  Share2, 
  Check, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  BookOpen, 
  Award, 
  Layers, 
  Sparkles,
  FileText,
  Bug,
  Copy,
  Tag,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  Calculator,
} from "lucide-react";

import Breadcrumbs from "@/components/common/Breadcrumbs";
import MarkdownMathRenderer from "@/components/common/MarkdownMathRenderer";
import PYQImageLightbox from "@/components/resources/pyqs/PYQImageLightbox";
import ReportQuestionModal from "@/components/modals/ReportQuestionModal";
import QuestionBookmarkButton from "@/components/playlists/QuestionBookmarkButton";
import { formatExamOrigin, getPaperSlug, SUBJECT_COLORS, DIFFICULTY_COLORS, getExamBadgeColor, MARKS_TO_ALL_COLOR, SUBJECT_SHORT_NAMES, DIFFICULTY_SHORT_NAMES } from "@/utils/pyq-helpers";

export default function QuestionDetailComponent({ question, notesHref = null, formulasHref = null }) {
  const [copied, setCopied] = useState(false);
  const [copiedBadge, setCopiedBadge] = useState(false); // for NTA ID copy feedback
  const [zoomedImage, setZoomedImage] = useState(null);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const searchParams = useSearchParams();
  const isDirectSolutionView = searchParams?.get("view") === "solution";

  const [selectedOption, setSelectedOption] = useState(null);
  const [selectedMultiOptions, setSelectedMultiOptions] = useState([]);
  const [numericValue, setNumericValue] = useState("");
  const [checkedState, setCheckedState] = useState(null);
  const [isSolutionRevealed, setIsSolutionRevealed] = useState(isDirectSolutionView);

  // Auto-reveal solution if accessed with ?view=solution during render transition
  const [prevDirectView, setPrevDirectView] = useState(isDirectSolutionView);
  if (prevDirectView !== isDirectSolutionView) {
    setPrevDirectView(isDirectSolutionView);
    if (isDirectSolutionView) {
      setIsSolutionRevealed(true);
    }
  }

  if (!question) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Question Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
          The requested question could not be found or has not been published yet.
        </p>
        <Link
          href="/previous-year-questions"
          className="px-6 py-2.5 rounded-xl text-sm font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-md transition-all"
        >
          Back to PYQs Hub
        </Link>
      </div>
    );
  }

  const inputFormat = question.input_format || question.question_type || "MCQ";
  const isMCQ = inputFormat === "MCQ";
  const isMulti = inputFormat === "MULTI_CORRECT";
  const isNumeric = inputFormat === "NUMERIC";
  const isMarksToAll =
    question.source_of_answer === "MARKS_TO_ALL" ||
    ((!question.correct_answer || (Array.isArray(question.correct_answer) && question.correct_answer.length === 0)) &&
      (!question.numeric_answer ||
        (question.numeric_answer.exact_value === null &&
          question.numeric_answer.min_value === null &&
          question.numeric_answer.max_value === null)));
  const correctAnswers = question.correct_answer || [];

  const handleRevealSolution = () => {
    setIsSolutionRevealed(true);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `${window.location.pathname}?view=solution`);
    }
  };

  const handleResetAttempt = () => {
    setSelectedOption(null);
    setSelectedMultiOptions([]);
    setNumericValue("");
    setCheckedState(null);
    setIsSolutionRevealed(false);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
  };

  const handleCheckAnswer = () => {
    if (isMarksToAll) {
      if (isMCQ && !selectedOption) return;
      if (isMulti && selectedMultiOptions.length === 0) return;
      if (isNumeric && !numericValue.trim()) return;

      setCheckedState({
        status: "bonus",
        isCorrect: true,
        isMarksToAll: true,
        message: "✨ Marks Awarded to All • Full marks are awarded for this question (Bonus/Dropped in official exam key).",
      });
      handleRevealSolution();
      return;
    }

    if (isMCQ) {
      if (!selectedOption) return;
      const correctArr = question.correct_answer || [];
      const isCorrect = correctArr.includes(selectedOption);
      setCheckedState({
        status: isCorrect ? "correct" : "incorrect",
        isCorrect,
        correctAnswers: correctArr,
        message: isCorrect
          ? "Correct! +4 Marks"
          : `Incorrect • Correct Answer is Option (${correctArr.join(", ")})`,
      });
      handleRevealSolution();
    } else if (isMulti) {
      if (selectedMultiOptions.length === 0) return;
      const correctArr = question.correct_answer || [];
      const isExactMatch =
        selectedMultiOptions.length === correctArr.length &&
        selectedMultiOptions.every((opt) => correctArr.includes(opt));
      const hasAnyWrong = selectedMultiOptions.some((opt) => !correctArr.includes(opt));
      const isPartial = !hasAnyWrong && !isExactMatch;
      const status = isExactMatch ? "correct" : isPartial ? "partial" : "incorrect";

      let msg = "";
      if (isExactMatch) {
        msg = "Correct! All correct options selected (+4 Marks).";
      } else if (isPartial) {
        const missing = correctArr.filter((opt) => !selectedMultiOptions.includes(opt)).sort();
        msg = `Partially Correct • You selected (${selectedMultiOptions.sort().join(", ")}), correct options also include (${missing.join(", ")})`;
      } else {
        msg = `Incorrect • Correct Options are (${correctArr.sort().join(", ")})`;
      }

      setCheckedState({
        status,
        isCorrect: isExactMatch,
        correctAnswers: correctArr,
        message: msg,
      });
      handleRevealSolution();
    } else if (isNumeric) {
      if (!numericValue.trim()) return;
      const val = parseFloat(numericValue);
      let isCorrect = false;
      const numAns = question.numeric_answer;
      if (numAns) {
        if (numAns.is_range && numAns.min_value !== null && numAns.max_value !== null) {
          isCorrect = val >= numAns.min_value && val <= numAns.max_value;
        } else if (numAns.exact_value !== null && numAns.exact_value !== undefined) {
          isCorrect = Math.abs(val - numAns.exact_value) < 0.01;
        }
      }
      setCheckedState({
        status: isCorrect ? "correct" : "incorrect",
        isCorrect,
        message: isCorrect
          ? "Correct! +4 Marks"
          : `Incorrect • Official Answer: ${numAns?.exact_value ?? `${numAns?.min_value} to ${numAns?.max_value}`}`,
      });
      handleRevealSolution();
    }
  };

  const handleToggleMulti = (key) => {
    if (checkedState || isSolutionRevealed) return;
    setSelectedMultiOptions((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const copyToClipboard = async (url) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = url;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy link:", err);
    }
  };

  const examOriginFull = formatExamOrigin(question, { isShort: false });
  const examOriginShort = formatExamOrigin(question, { isShort: true });

  const inlineDiagramIndices = new Set(
    [...(question.question_text?.matchAll(/\{\{diagram[:_](\d+)\}\}/gi) || [])].map((m) => parseInt(m[1], 10))
  );
  const remainingQuestionDiagrams = (question.question_diagram_urls || [])
    .map((imgUrl, i) => ({ imgUrl, i }))
    .filter(({ i }) => !inlineDiagramIndices.has(i));

  const inlinePassageDiagramIndices = new Set(
    [...(question.linked_passage_text?.matchAll(/\{\{passage_diagram[:_](\d+)\}\}/gi) || [])].map((m) => parseInt(m[1], 10))
  );
  const remainingPassageDiagrams = (question.linked_passage_diagram_urls || [])
    .map((imgUrl, i) => ({ imgUrl, i }))
    .filter(({ i }) => !inlinePassageDiagramIndices.has(i));

  const handleShare = async () => {
    if (typeof window === "undefined") return;
    const url = window.location.href;
    const shareTitle = question.title || `${examOriginFull ? examOriginFull + " " : ""}${question.subject || ""} - ${question.chapter || ""} PYQ`.trim();
    const shareText = `Check out this ${shareTitle} with solution on JEE Challenger`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url,
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          await copyToClipboard(url);
        }
      }
    } else {
      await copyToClipboard(url);
    }
  };

  return (
    <div className="min-h-screen text-gray-900 dark:text-gray-100 pt-4 sm:pt-6 pb-12">
      <div className="max-w-5xl mx-auto px-4">
        
        {/* Navigation & Breadcrumbs Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 sm:mb-5">
          <Breadcrumbs
            crumbs={[
              { label: "PYQs", href: "/previous-year-questions" },
              { label: question.title || "Question Solution" },
            ]}
            className="min-w-0 max-w-full"
          />

          <Link
            href={`/previous-year-questions?subject=${encodeURIComponent(question.subject || "ALL")}&chapter_id=${encodeURIComponent(question.chapter_id || "ALL")}`}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm transition-all whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">More from {question.chapter}</span>
          </Link>
        </div>

        <div className="space-y-6 sm:space-y-8">
          {/* Main Question Card */}
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] border border-slate-200 dark:border-gray-800 ring-1 ring-black/[0.03] dark:ring-white/[0.06] overflow-hidden">
          
          {/* Card Header & Metadata */}
          <div className="p-4 sm:p-6 md:p-8 bg-gray-50/80 dark:bg-[#0d1320] border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-start justify-between gap-3 mb-3">
              {/* Metadata Badges */}
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${SUBJECT_COLORS[question.subject] || "bg-gray-100 text-gray-700"}`}>
                  <span className="hidden sm:inline">{question.subject}</span>
                  <span className="sm:hidden">{SUBJECT_SHORT_NAMES[question.subject] || question.subject}</span>
                </span>
                {question.difficulty && (
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${DIFFICULTY_COLORS[question.difficulty] || ""}`}>
                    <span className="hidden sm:inline">{question.difficulty}</span>
                    <span className="sm:hidden">{DIFFICULTY_SHORT_NAMES[question.difficulty] || question.difficulty}</span>
                  </span>
                )}
                {isMarksToAll && (
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${MARKS_TO_ALL_COLOR} flex items-center gap-1.5`}>
                    <Sparkles className="w-3.5 h-3.5" />
                    Marks to All
                  </span>
                )}
                {getPaperSlug(question) ? (
                  <Link
                    href={`/paper/${getPaperSlug(question)}`}
                    prefetch={false}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Open full paper: ${examOriginFull}`}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border hover:opacity-80 transition-opacity inline-block ${getExamBadgeColor(question.exam_type || examOriginFull)}`}
                  >
                    <span className="hidden sm:inline">{examOriginFull}</span>
                    <span className="sm:hidden">{examOriginShort}</span>
                  </Link>
                ) : (
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${getExamBadgeColor(question.exam_type || examOriginFull)}`}
                  >
                    <span className="hidden sm:inline">{examOriginFull}</span>
                    <span className="sm:hidden">{examOriginShort}</span>
                  </span>
                )}
              </div>

              {/* Action Buttons (Share & Report Bug) */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <QuestionBookmarkButton questionId={question._id} />
                <button
                  type="button"
                  onClick={handleShare}
                  title={copied ? "Link copied!" : "Share question"}
                  aria-label={copied ? "Link copied" : "Share question"}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg text-xs font-bold bg-orange-50 dark:bg-orange-950/40 border border-solid border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/50 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="hidden sm:inline text-emerald-600 dark:text-emerald-400">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Share</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsReportOpen(true)}
                  title="Report a bug in this question"
                  aria-label="Report a bug"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg text-xs font-bold bg-gray-100 dark:bg-gray-800 border border-solid border-gray-200 dark:border-gray-800 text-gray-400 dark:text-gray-500 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500 dark:hover:text-red-500 hover:border-red-200 dark:hover:border-red-800 shadow-sm transition-colors duration-100 cursor-pointer whitespace-nowrap"
                >
                  <Bug className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Report Bug</span>
                </button>
              </div>
            </div>

            <h1 className="text-lg sm:text-2xl md:text-3xl font-black text-gray-900 dark:text-white leading-tight mt-2">
              {question.title || "Question Details"}
            </h1>
          </div>

          {/* Question Body */}
          <div className="p-6 md:p-8 space-y-6">
            
            {/* Linked Passage (for COMPREHENSION questions) */}
            {(question.linked_passage_text || remainingPassageDiagrams.length > 0) && (
              <div className="p-4 md:p-5 rounded-2xl bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/20 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-orange-600 dark:text-orange-400 uppercase tracking-wider">
                  <FileText className="w-4 h-4" />
                  <span>Comprehension Passage</span>
                </div>
                {question.linked_passage_text && (
                  <div className="text-gray-800 dark:text-gray-200 text-sm md:text-base leading-relaxed min-w-0">
                    <MarkdownMathRenderer
                      content={question.linked_passage_text}
                      passageDiagramUrls={question.linked_passage_diagram_urls}
                      onImageClick={setZoomedImage}
                    />
                  </div>
                )}
                {remainingPassageDiagrams.length > 0 && (
                  <div className="flex flex-wrap items-start gap-4 pt-1">
                    {remainingPassageDiagrams.map(({ imgUrl, i }) => (
                      <div
                        key={i}
                        onClick={() => setZoomedImage(imgUrl)}
                        className="relative rounded-2xl border border-orange-200 dark:border-orange-900/40 p-2.5 bg-white dark:bg-gray-800 shadow-sm max-w-lg cursor-zoom-in hover:border-orange-500/70 hover:shadow-md transition-all"
                      >
                        <img
                          src={imgUrl}
                          alt={`Passage Diagram ${i + 1}`}
                          className="max-h-72 w-auto object-contain rounded-xl mx-auto"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Question Text */}
            <div className="text-gray-900 dark:text-gray-100 text-lg md:text-xl leading-relaxed min-w-0">
              <MarkdownMathRenderer
                content={question.question_text}
                diagramUrls={question.question_diagram_urls}
                passageDiagramUrls={question.linked_passage_diagram_urls}
                onImageClick={setZoomedImage}
              />
            </div>

            {/* Official Notice for Marks to All / Bonus Question */}
            {isMarksToAll && (
              <div className="p-4 md:p-5 rounded-2xl bg-purple-500/5 dark:bg-purple-500/10 border border-purple-500/20 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" />
                  <span>Official Notice: Marks Awarded to All</span>
                </div>
                <p className="text-gray-800 dark:text-gray-200 text-sm md:text-base leading-relaxed">
                  This question was dropped / full marks were awarded to all candidates in the official answer key by the exam conducting body due to an ambiguity or error in the question or options.
                </p>
              </div>
            )}

            {/* Question Diagrams with click-to-zoom (remaining unplaced diagrams) */}
            {remainingQuestionDiagrams.length > 0 && (
              <div className="flex flex-wrap items-start gap-4 pt-2">
                {remainingQuestionDiagrams.map(({ imgUrl, i }) => (
                  <div
                    key={i}
                    onClick={() => setZoomedImage(imgUrl)}
                    className="relative rounded-2xl border border-gray-200 dark:border-gray-800 p-3 bg-white dark:bg-gray-800 shadow-md max-w-lg cursor-zoom-in hover:border-orange-500/70 hover:shadow-lg transition-all"
                  >
                    <img
                      src={imgUrl}
                      alt={`Question Diagram ${i + 1}`}
                      className="max-h-80 w-auto object-contain rounded-xl mx-auto"
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Options Layout */}
            {(isMCQ || isMulti) && question.options && (
              <div className="pt-4 space-y-3">
                <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Options
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {["A", "B", "C", "D"].map((key) => {
                    const opt = question.options[key];
                    const optDiagrams = opt?.diagram_urls || (opt?.diagram_url ? [opt.diagram_url] : []);
                    if (!opt || (!opt.text && optDiagrams.length === 0)) return null;

                    const remainingOptDiagrams = optDiagrams.filter((url, idx) => {
                      const regex = new RegExp(`\\{\\{diagram[:_]${idx}\\}\\}`, 'i');
                      return !opt.text || !regex.test(opt.text);
                    });

                    const isRevealed = isSolutionRevealed || !!checkedState;
                    const isCorrect = isRevealed && !isMarksToAll && correctAnswers.includes(key);
                    const isSelected = isMCQ ? selectedOption === key : selectedMultiOptions.includes(key);
                    const isUserWrong = isRevealed && checkedState && isSelected && !isCorrect;

                    const containerClasses = isRevealed
                      ? isCorrect
                        ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-500/40"
                        : isUserWrong
                        ? "border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 ring-2 ring-rose-500/40"
                        : "border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 opacity-70"
                      : isSelected
                      ? "border-orange-500 bg-orange-50/70 dark:bg-orange-950/40 ring-2 ring-orange-500/30 shadow-sm"
                      : "border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 hover:border-gray-300 dark:hover:border-gray-700 cursor-pointer";

                    const badgeClasses = isRevealed
                      ? isCorrect
                        ? "bg-emerald-600 text-white shadow-sm"
                        : isUserWrong
                        ? "bg-rose-600 text-white shadow-sm"
                        : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                      : isSelected
                      ? "bg-orange-600 text-white shadow-sm"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300";

                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={isRevealed}
                        onClick={() => {
                          if (isRevealed) return;
                          if (isMCQ) {
                            setSelectedOption(key);
                          } else {
                            handleToggleMulti(key);
                          }
                        }}
                        className={`p-4 rounded-2xl border text-left w-full transition-all flex items-start gap-3 ${containerClasses}`}
                      >
                        <span className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center font-bold text-xs ${badgeClasses}`}>
                          {key}
                        </span>
                        <div className="flex-1 text-sm pt-0.5 leading-relaxed text-gray-900 dark:text-gray-100">
                          {opt.text && (
                            <MarkdownMathRenderer
                              content={opt.text}
                              diagramUrls={optDiagrams}
                              onImageClick={setZoomedImage}
                            />
                          )}
                          {remainingOptDiagrams.length > 0 && (
                            <div className={`flex flex-wrap gap-2 ${opt.text ? "mt-3" : "mt-0"}`}>
                              {remainingOptDiagrams.map((url, idx) => (
                                <div
                                  key={idx}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setZoomedImage(url);
                                  }}
                                  className="relative p-2 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-800 max-w-full inline-block cursor-zoom-in hover:border-orange-500/70 hover:shadow-sm transition-all"
                                >
                                  <img
                                    src={url}
                                    alt={`Option ${key} Diagram ${idx + 1}`}
                                    className="max-h-64 sm:max-h-72 w-auto object-contain rounded-lg mx-auto"
                                  />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        {isRevealed && isCorrect && (
                          <span className="shrink-0 flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-md">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Correct
                          </span>
                        )}
                        {isRevealed && isUserWrong && (
                          <span className="shrink-0 flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/60 px-2 py-0.5 rounded-md">
                            <XCircle className="w-3.5 h-3.5" />
                            Your Choice
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Numerical Input / Official Answer */}
            {isNumeric && !isSolutionRevealed && !checkedState && (
              <div className="pt-2 max-w-xs space-y-1.5">
                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Enter Numerical Value
                </label>
                <input
                  type="number"
                  step="any"
                  value={numericValue}
                  onChange={(e) => setNumericValue(e.target.value)}
                  placeholder="e.g. 4.5"
                  className="w-full px-4 py-2.5 rounded-xl text-sm bg-gray-50 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-900 dark:text-white font-mono font-bold outline-none focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
                />
              </div>
            )}

            {/* Numerical Official Answer Box (When Revealed) */}
            {isNumeric && !isMarksToAll && (isSolutionRevealed || !!checkedState) && (
              <div className="p-4 rounded-2xl border border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 ring-2 ring-emerald-500/30 flex items-center justify-between gap-4 max-w-md">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 block mb-1">
                    Official Numerical Answer
                  </span>
                  <span className="text-2xl font-black font-mono text-emerald-800 dark:text-emerald-200">
                    {question.numeric_answer?.exact_value !== null && question.numeric_answer?.exact_value !== undefined
                      ? question.numeric_answer.exact_value
                      : `${question.numeric_answer?.min_value} to ${question.numeric_answer?.max_value}`}
                  </span>
                </div>
                <CheckCircle2 className="w-8 h-8 text-emerald-500 shrink-0" />
              </div>
            )}

            {/* Feedback Alert Banner */}
            {checkedState && (
              <div
                className={`p-4 rounded-2xl flex items-center gap-3 border ${
                  checkedState.status === "correct" || checkedState.status === "bonus"
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                    : checkedState.status === "partial"
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400"
                    : "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300"
                }`}
              >
                {checkedState.status === "correct" || checkedState.status === "bonus" ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
                ) : checkedState.status === "partial" ? (
                  <AlertCircle className="w-5 h-5 shrink-0 text-amber-500" />
                ) : (
                  <XCircle className="w-5 h-5 shrink-0 text-rose-500" />
                )}
                <span className="text-sm font-bold">{checkedState.message}</span>
              </div>
            )}

            {/* Action Controls Row */}
            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center justify-between gap-3">
              {!isSolutionRevealed && !checkedState ? (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCheckAnswer}
                    disabled={isMCQ ? !selectedOption : isMulti ? selectedMultiOptions.length === 0 : !numericValue.trim()}
                    className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-md hover:from-orange-700 hover:to-red-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    Check Answer
                  </button>
                  <button
                    type="button"
                    onClick={handleRevealSolution}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all cursor-pointer border border-gray-200 dark:border-gray-700"
                  >
                    <Eye className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span>Reveal Solution</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetAttempt}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all cursor-pointer border border-gray-200 dark:border-gray-700"
                  >
                    <RotateCcw className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span>Reset &amp; Try Again</span>
                  </button>
                </div>
              )}
            </div>

            {/* Topics & Concepts Badges */}
            {question.badges && question.badges.length > 0 && (
              <div className="pt-2 border-t border-gray-100 dark:border-gray-800 space-y-3">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  <Tag className="w-3.5 h-3.5" />
                  Topics &amp; Concepts
                </h3>
                <div className="flex flex-wrap gap-2">
                  {question.badges.map((badge, i) => {
                    if (badge.action === "navigate") {
                      return (
                        <Link
                          key={i}
                          href={badge.url}
                          prefetch={false}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all hover:shadow-sm ${
                            badge.type === "chapter"
                              ? "bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-950/50"
                              : "bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-950/50"
                          }`}
                        >
                          {badge.label}
                        </Link>
                      );
                    }

                    if (badge.action === "copy") {
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={async () => {
                            try {
                              if (navigator?.clipboard?.writeText) {
                                await navigator.clipboard.writeText(badge.value);
                              } else {
                                const ta = document.createElement("textarea");
                                ta.value = badge.value;
                                ta.style.position = "fixed";
                                ta.style.opacity = "0";
                                document.body.appendChild(ta);
                                ta.select();
                                document.execCommand("copy");
                                document.body.removeChild(ta);
                              }
                              setCopiedBadge(true);
                              setTimeout(() => setCopiedBadge(false), 2000);
                            } catch (err) {
                              console.error("Failed to copy NTA ID:", err);
                            }
                          }}
                          title="Copy NTA ID to clipboard"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                        >
                          <span>{badge.label}</span>
                          {copiedBadge ? (
                            <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                          ) : (
                            <Copy className="w-3 h-3 shrink-0 opacity-50" />
                          )}
                        </button>
                      );
                    }

                    // action === "none" — static display
                    return (
                      <span
                        key={i}
                        className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold border bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-800"
                      >
                        {badge.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Step-by-Step KaTeX Solution Card */}
        <div id="solution" className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] border border-slate-200 dark:border-gray-800 ring-1 ring-black/[0.03] dark:ring-white/[0.06] overflow-hidden">
          {/* Solution Banner Header */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-orange-600 to-red-600 text-white flex items-center justify-between gap-2.5">
            <h2 className="text-base sm:text-lg font-bold tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              <span>Step-by-Step Solution</span>
            </h2>
            {!isSolutionRevealed && (
              <span className="text-xs font-semibold bg-white/20 px-2.5 py-1 rounded-lg">
                Hidden
              </span>
            )}
          </div>

          {/* Solution Body */}
          {isSolutionRevealed ? (
            <div className="p-6 md:p-8 space-y-6">
              <div className="text-gray-900 dark:text-gray-100 text-base md:text-lg leading-relaxed space-y-4 min-w-0">
                <MarkdownMathRenderer
                  content={question.solution || question.solution_text || "Solution will be uploaded soon."}
                  diagramUrls={question.question_diagram_urls}
                  passageDiagramUrls={question.linked_passage_diagram_urls}
                  onImageClick={setZoomedImage}
                />
              </div>
            </div>
          ) : (
            <div className="p-6 md:p-8 text-center space-y-3">
              <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Test your understanding first. Attempt the question above, or reveal the complete step-by-step derivation.
              </p>
              <button
                type="button"
                onClick={handleRevealSolution}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 hover:bg-orange-100 dark:hover:bg-orange-900/60 border border-orange-200 dark:border-orange-800 transition-all cursor-pointer shadow-sm"
              >
                <Eye className="w-4 h-4" />
                <span>Reveal Step-by-Step Solution</span>
              </button>
            </div>
          )}
        </div>

        {/* Revise This Chapter (Study Notes & Formula Sheet) */}
        {(notesHref || formulasHref) && (
          <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] border border-slate-200 dark:border-gray-800 ring-1 ring-black/[0.03] dark:ring-white/[0.06] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Revise This Chapter
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                {question.chapter}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {notesHref && (
                <Link
                  href={notesHref}
                  prefetch={false}
                  title={`${question.chapter} Study Notes`}
                  aria-label={`${question.chapter} Study Notes`}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border hover:opacity-85 transition-opacity ${SUBJECT_COLORS[question.subject] || "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700"}`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>Study Notes</span>
                </Link>
              )}
              {formulasHref && (
                <Link
                  href={formulasHref}
                  prefetch={false}
                  title={`${question.chapter} Formula Sheet`}
                  aria-label={`${question.chapter} Formula Sheet`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <Calculator className="w-4 h-4 shrink-0" />
                  <span>Formula Sheet</span>
                </Link>
              )}
            </div>
          </div>
        )}

        {/* Previous / Next Question Stepper */}
        {question.navigation && (
          <div className="flex items-center justify-between gap-4 pt-1">
            {question.navigation.prev ? (
              <Link
                href={`/question/${question.navigation.prev.slug}${isSolutionRevealed ? "?view=solution" : ""}`}
                prefetch={false}
                title={question.navigation.prev.title}
                aria-label={`Previous question: ${question.navigation.prev.title}`}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Previous</span>
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 opacity-40 cursor-not-allowed select-none shadow-sm"
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Previous</span>
              </button>
            )}

            {question.navigation.next ? (
              <Link
                href={`/question/${question.navigation.next.slug}${isSolutionRevealed ? "?view=solution" : ""}`}
                prefetch={false}
                title={question.navigation.next.title}
                aria-label={`Next question: ${question.navigation.next.title}`}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm transition-all cursor-pointer ml-auto"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 opacity-40 cursor-not-allowed select-none shadow-sm ml-auto"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        )}

        </div>

      </div>

      {/* High-Resolution Diagram Zoom Lightbox Modal */}
      {zoomedImage && (
        <PYQImageLightbox
          src={zoomedImage}
          alt={question?.title || "Question Diagram"}
          onClose={() => setZoomedImage(null)}
        />
      )}

      {/* Bug Report Modal */}
      <ReportQuestionModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        question={question}
      />
    </div>
  );
}