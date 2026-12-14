import React from "react";
import { AlertTriangle, Lightbulb } from "lucide-react";
import NoteDiagram from "./NoteDiagrams";

function extractText(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement(node) && node.props?.children !== undefined) {
    return extractText(node.props.children);
  }
  return "";
}

function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const NOTE_ACCENTS = {
  physics: {
    bar: "bg-blue-600 dark:bg-blue-400",
    code: "text-blue-700 dark:text-blue-300",
    ruleBox: "border-blue-200 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/25",
    ruleIcon: "text-blue-600 dark:text-blue-400",
    ruleText: "text-blue-950 dark:text-blue-100 [&>p]:text-blue-950 [&>p]:dark:text-blue-100",
    quoteBorder: "border-blue-500",
  },
  chemistry: {
    bar: "bg-emerald-600 dark:bg-emerald-400",
    code: "text-emerald-700 dark:text-emerald-300",
    ruleBox: "border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/25",
    ruleIcon: "text-emerald-600 dark:text-emerald-400",
    ruleText: "text-emerald-950 dark:text-emerald-100 [&>p]:text-emerald-950 [&>p]:dark:text-emerald-100",
    quoteBorder: "border-emerald-500",
  },
  mathematics: {
    bar: "bg-purple-600 dark:bg-purple-400",
    code: "text-purple-700 dark:text-purple-300",
    ruleBox: "border-purple-200 dark:border-purple-800/70 bg-purple-50/70 dark:bg-purple-950/25",
    ruleIcon: "text-purple-600 dark:text-purple-400",
    ruleText: "text-purple-950 dark:text-purple-100 [&>p]:text-purple-950 [&>p]:dark:text-purple-100",
    quoteBorder: "border-purple-500",
  },
};

/**
 * Compact, high-density markdown component map tailored for JEE Study Notes
 * (distinct from blog article prose styling).
 */
export function getStudyNotesMarkdownComponents(subject = "physics", diagrams = {}) {
  const accent = NOTE_ACCENTS[String(subject).toLowerCase()] || NOTE_ACCENTS.physics;

  return {
    h2: ({ id, children }) => {
      const text = extractText(children);
      const generatedId = id || slugifyHeading(text);
      return (
        <h2
          id={generatedId}
          className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mt-8 first:mt-0 mb-3 pb-2 border-b border-slate-200 dark:border-gray-800 scroll-mt-24 flex items-stretch gap-2.5"
        >
          <span className={`w-1.5 self-stretch my-0.5 rounded-full ${accent.bar} shrink-0`} />
          <span>{children}</span>
        </h2>
      );
    },
    h3: ({ id, children }) => {
      const text = extractText(children);
      const generatedId = id || slugifyHeading(text);
      return (
        <h3
          id={generatedId}
          className="text-base sm:text-lg font-semibold text-gray-900 dark:text-gray-100 mt-5 mb-2 scroll-mt-24"
        >
          {children}
        </h3>
      );
    },
    p: ({ children }) => (
      <p className="text-sm sm:text-[15px] text-gray-700 dark:text-gray-300 leading-relaxed mb-3 last:mb-0">
        {children}
      </p>
    ),
    ul: ({ children }) => (
      <ul className="list-disc pl-5 space-y-2 mb-4 text-sm sm:text-[15px] text-gray-700 dark:text-gray-300">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="list-decimal pl-5 space-y-2 mb-4 text-sm sm:text-[15px] text-gray-700 dark:text-gray-300">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="leading-relaxed [&>p]:mb-1.5">{children}</li>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold text-gray-900 dark:text-white">{children}</strong>
    ),
    hr: () => <hr className="my-6 border-slate-200 dark:border-gray-800" />,
    table: ({ children }) => (
      <div className="my-4 overflow-x-auto custom-scrollbar rounded-xl border border-slate-200 dark:border-gray-800">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-slate-100/90 dark:bg-gray-800/80 text-gray-900 dark:text-gray-100 font-semibold">
        {children}
      </thead>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-slate-200 dark:divide-gray-800 bg-white dark:bg-gray-900">
        {children}
      </tbody>
    ),
    tr: ({ children }) => (
      <tr className="hover:bg-slate-50/70 dark:hover:bg-gray-800/40 transition-colors">
        {children}
      </tr>
    ),
    th: ({ children }) => (
      <th className="px-3.5 py-2.5 whitespace-nowrap border-b border-slate-200 dark:border-gray-800">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-3.5 py-2.5 text-gray-700 dark:text-gray-300 align-middle">
        {children}
      </td>
    ),
    blockquote: ({ children }) => {
      const rawText = extractText(children).trim();
      const isTrap = rawText.startsWith("TRAP:");
      const isRule = rawText.startsWith("KEY RULE:");

      if (isTrap) {
        return (
          <div className="my-4 rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/25 px-4 py-3 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm text-amber-950 dark:text-amber-100 [&>p]:text-amber-950 [&>p]:dark:text-amber-100 [&>p]:mb-0">
              {children}
            </div>
          </div>
        );
      }

      if (isRule) {
        return (
          <div className={`my-4 rounded-xl border ${accent.ruleBox} px-4 py-3 flex items-start gap-3`}>
            <Lightbulb className={`w-4 h-4 ${accent.ruleIcon} shrink-0 mt-0.5`} />
            <div className={`text-sm ${accent.ruleText} [&>p]:mb-0`}>
              {children}
            </div>
          </div>
        );
      }

      return (
        <blockquote className={`my-4 border-l-4 ${accent.quoteBorder} pl-4 py-1 text-sm text-gray-700 dark:text-gray-300 bg-slate-50 dark:bg-gray-800/40 rounded-r-lg`}>
          {children}
        </blockquote>
      );
    },
    pre: ({ children }) => <>{children}</>,
    code: ({ className, children }) => {
      if (className === "language-diagram") {
        const diagramId = extractText(children).trim();
        return <NoteDiagram spec={diagrams?.[diagramId]} />;
      }

      const isBlock = Boolean(className);
      if (isBlock) {
        return (
          <pre className="my-4 p-4 rounded-xl bg-slate-900 text-slate-100 overflow-x-auto custom-scrollbar text-xs sm:text-sm">
            <code className={className}>{children}</code>
          </pre>
        );
      }

      return (
        <code className={`px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-gray-800 ${accent.code} font-mono text-xs sm:text-sm`}>
          {children}
        </code>
      );
    },
  };
}
