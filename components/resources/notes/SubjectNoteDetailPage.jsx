import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import 'katex/dist/katex.min.css';
import { ArrowLeft, ArrowUpRight, FileSpreadsheet, Lock, AlertCircle } from 'lucide-react';

import Breadcrumbs from '@/components/common/Breadcrumbs';
import StructuredData from '@/components/common/StructuredData';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import StudyNoteWorkspace from '@/components/resources/notes/StudyNoteWorkspace';
import EffortMeter from '@/components/resources/notes/EffortMeter';
import { getStudyNotesMarkdownComponents } from '@/components/resources/notes/studyNotesMarkdown';
import { notesService } from '@/server/services/notes';
import { pyqsService } from '@/server/services/pyqs';
import { ogImageMeta } from '@/utils/og-metadata';

const SUBJECT_THEMES = {
  physics: {
    label: 'Physics',
    heroGradient: 'from-blue-600 via-blue-700 to-purple-700 dark:from-blue-900 dark:to-purple-900',
    subtitleText: 'text-blue-100',
    scopeText: 'text-blue-50',
    iconBox: 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400',
    formulaBtn: 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/60 text-blue-700 dark:text-blue-300',
    returnBtn: 'bg-blue-600 hover:bg-blue-700',
    scrollGrad: 'from-blue-600 to-purple-600',
    scrollHover: 'hover:from-blue-700 hover:to-purple-700',
  },
  chemistry: {
    label: 'Chemistry',
    heroGradient: 'from-green-600 via-green-700 to-teal-700 dark:from-green-900 dark:to-teal-900',
    subtitleText: 'text-green-100',
    scopeText: 'text-green-50',
    iconBox: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
    formulaBtn: 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300',
    returnBtn: 'bg-emerald-600 hover:bg-emerald-700',
    scrollGrad: 'from-green-600 to-teal-600',
    scrollHover: 'hover:from-green-700 hover:to-teal-700',
  },
  mathematics: {
    label: 'Mathematics',
    heroGradient: 'from-purple-600 via-purple-700 to-pink-700 dark:from-purple-900 dark:to-pink-900',
    subtitleText: 'text-purple-100',
    scopeText: 'text-purple-50',
    iconBox: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400',
    formulaBtn: 'bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/50 dark:hover:bg-purple-900/60 text-purple-700 dark:text-purple-300',
    returnBtn: 'bg-purple-600 hover:bg-purple-700',
    scrollGrad: 'from-purple-600 to-pink-600',
    scrollHover: 'hover:from-purple-700 hover:to-pink-700',
  },
};

function formatExamScope(scope) {
  if (scope === 'JEE_MAIN') return 'JEE Main';
  if (scope === 'JEE_ADVANCED') return 'JEE Advanced';
  if (scope === 'ARCHIVE') return 'Archive';
  return scope;
}

function slugifyChapterName(name = '') {
  return String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function generateSubjectNoteMetadata(subject, slug) {
  const theme = SUBJECT_THEMES[subject] || SUBJECT_THEMES.physics;
  const note = await notesService.getNoteBySlug(subject, slug);

  if (!note) {
    return {
      title: `${theme.label} Study Notes | JEE Challenger`,
      robots: { index: false, follow: true },
    };
  }

  const pageOg = ogImageMeta({
    title: `${note.title} Study Notes`,
    subtitle: note.summary,
    theme: subject,
    alt: `${note.title} — JEE ${theme.label} Revision Notes`,
  });

  const canonical = `/${subject}/notes/${note.slug}`;

  return {
    title: `${note.title} Study Notes | JEE Challenger`,
    description: note.summary,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: `${note.title} Study Notes | JEE Challenger`,
      description: note.summary,
      url: canonical,
      siteName: 'JEE Challenger',
      images: pageOg.images,
      locale: 'en_IN',
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${note.title} Study Notes | JEE Challenger`,
      description: note.summary,
      images: pageOg.twitterImages,
    },
  };
}

export default async function SubjectNoteDetailPage({ subject, slug }) {
  const theme = SUBJECT_THEMES[subject] || SUBJECT_THEMES.physics;
  const subjectPath = `/${subject}`;

  const [note, syllabus] = await Promise.all([
    notesService.getNoteBySlug(subject, slug),
    pyqsService.getSyllabus().catch(() => null),
  ]);

  const subjectChapters = Array.isArray(syllabus?.chapters)
    ? syllabus.chapters.filter((c) => c.subject === subject)
    : [];

  if (!note) {
    const matchedChapter = subjectChapters.find(
      (c) => slugifyChapterName(c.name) === slug
    );

    return (
      <div>
        <div className={`relative overflow-hidden bg-gradient-to-r ${theme.heroGradient} pb-14 sm:pb-16 pt-4`}>
          <Breadcrumbs
            crumbs={[
              { label: 'Resources', href: '/resources' },
              { label: theme.label, href: subjectPath },
              { label: matchedChapter ? matchedChapter.name : 'Chapter Not Found', href: subjectPath },
            ]}
            hasBanner={true}
            className="pb-10"
          />
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white relative z-10">
            <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3 drop-shadow-md">
              {matchedChapter ? matchedChapter.name : 'Invalid Chapter'}
            </h1>
            <p className={`text-base md:text-lg ${theme.subtitleText} max-w-2xl mx-auto`}>
              {matchedChapter
                ? 'Study notes for this chapter are coming soon.'
                : `We could not find a ${theme.label} chapter matching this URL.`}
            </p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-slate-200 dark:border-gray-800 shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_24px_rgba(0,0,0,0.4)] ring-1 ring-black/[0.03] dark:ring-white/[0.06] px-6 sm:px-12 py-14 sm:py-16 min-h-[340px] flex flex-col items-center justify-center text-center">
            <div className={`w-16 h-16 rounded-2xl mx-auto mb-6 flex items-center justify-center ${theme.iconBox}`}>
              {matchedChapter ? <Lock className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-3">
              {matchedChapter ? 'Study Notes Coming Soon' : 'Invalid Chapter'}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 max-w-lg mx-auto leading-relaxed mb-8">
              {matchedChapter
                ? `We are currently preparing high-yield revision notes for ${matchedChapter.name}. Meanwhile, you can use the Formula Sheets and PYQs for this chapter.`
                : `Please return to the ${theme.label} Study Notes hub to select a valid chapter.`}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5">
              {matchedChapter && (
                <>
                  <Link
                    href={`${subjectPath}/formulas?chapter_id=${encodeURIComponent(matchedChapter.id)}`}
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-colors ${theme.formulaBtn}`}
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Open Formula Sheet</span>
                  </Link>
                  <Link
                    href={`/previous-year-questions?subject=${encodeURIComponent(theme.label)}&chapter_id=${encodeURIComponent(matchedChapter.id)}`}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-orange-50 hover:bg-orange-100 dark:bg-orange-950/40 dark:hover:bg-orange-900/50 text-orange-700 dark:text-orange-300 text-sm font-semibold transition-colors"
                  >
                    <span>Practice PYQs</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </>
              )}
              <Link
                href={subjectPath}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold shadow-sm transition-colors ${theme.returnBtn}`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to {theme.label}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const chapterMeta = subjectChapters.find((c) => c.id === note.chapter_id) || null;
  const chapterTags = Array.isArray(syllabus?.tags) && note.chapter_id
    ? syllabus.tags.filter((t) => t.primary_chapter_id === note.chapter_id)
    : [];

  const remarkPlugins = note.hasMath ? [remarkGfm, remarkMath] : [remarkGfm];
  const rehypePlugins = note.hasMath ? [rehypeSlug, rehypeKatex] : [rehypeSlug];
  const noteUrl = `${subjectPath}/notes/${note.slug}`;

  return (
    <div className="min-h-screen pb-20">
      <StructuredData
        type="breadcrumb"
        data={{
          items: [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            { name: theme.label, path: subjectPath },
            { name: note.chapter, path: noteUrl },
          ],
        }}
      />
      <StructuredData
        type="learningResource"
        data={{
          name: `${note.title} — JEE ${theme.label} Study Notes`,
          description: note.summary,
          subject: theme.label,
          learningResourceType: ['Study Notes', 'Revision Guide'],
        }}
      />

      {/* Hero Banner */}
      <div className={`relative overflow-hidden bg-gradient-to-r ${theme.heroGradient} pb-14 sm:pb-16 pt-4`}>
        <Breadcrumbs
          crumbs={[
            { label: 'Resources', href: '/resources' },
            { label: theme.label, href: subjectPath },
            { label: note.chapter, href: noteUrl },
          ]}
          hasBanner={true}
          className="pb-10"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-bold uppercase tracking-wider">
              {theme.label}{chapterMeta?.unit ? ` • ${chapterMeta.unit}` : ''}
            </span>
            {Array.isArray(chapterMeta?.exam_scope) &&
              chapterMeta.exam_scope.map((scope) => (
                <span
                  key={scope}
                  className={`px-2.5 py-1 rounded-full bg-white/10 border border-white/20 ${theme.scopeText} text-xs font-semibold`}
                >
                  {formatExamScope(scope)}
                </span>
              ))}
            {typeof chapterMeta?.effort_weight === 'number' && (
              <span className={`px-3 py-1 rounded-full bg-white/10 border border-white/20 ${theme.scopeText} text-xs font-semibold`}>
                <EffortMeter weight={chapterMeta.effort_weight} variant="hero" />
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3 drop-shadow-md">
            {note.title}
          </h1>
          <p className={`text-base md:text-lg ${theme.subtitleText} max-w-3xl leading-relaxed`}>
            {note.summary}
          </p>
        </div>
      </div>

      {/* 2-Column Study Workspace */}
      <StudyNoteWorkspace
        subject={theme.label}
        subjectPath={subjectPath}
        chapter={note.chapter}
        chapterId={note.chapter_id || ''}
        chapterTags={chapterTags}
        content={note.content}
      >
        <ReactMarkdown
          remarkPlugins={remarkPlugins}
          rehypePlugins={rehypePlugins}
          components={getStudyNotesMarkdownComponents(subject, note.diagrams || {})}
        >
          {note.content}
        </ReactMarkdown>
      </StudyNoteWorkspace>

      <div className="hidden lg:block">
        <ScrollToTopButton
          gradientColors={theme.scrollGrad}
          hoverColors={theme.scrollHover}
        />
      </div>
    </div>
  );
}
