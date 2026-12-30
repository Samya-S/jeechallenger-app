import Image from 'next/image';
import Link from 'next/link';
import { memo, useState } from 'react';

// Memoize date formatting to avoid recalculation
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return isNaN(date.getTime())
    ? ''
    : date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
};

const formatMiniDate = (dateString) => {
  if (!dateString) return 'RECENT';
  const date = new Date(dateString);
  return isNaN(date.getTime())
    ? 'RECENT'
    : date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }).toUpperCase();
};

function NewsCard({ article }) {
  const [imageError, setImageError] = useState(false);
  const formattedDate = formatDate(article.publishedAt);
  const miniDate = formatMiniDate(article.publishedAt);
  const publisherName = article.source?.name || 'JEE News';

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-slate-200 dark:border-gray-800 ring-1 ring-black/[0.03] dark:ring-white/[0.06] overflow-hidden group h-full flex flex-col text-left">
      <div className="relative h-48 w-full overflow-hidden flex-shrink-0">
        {!imageError && article.image ? (
          <>
            <Image
              src={article.image}
              alt={article.title || 'JEE News'}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </>
        ) : (
          <div className="relative h-full w-full bg-[#faf8f5] dark:bg-gray-950 p-5 flex flex-col justify-between border-b border-slate-200 dark:border-gray-800 transition-colors duration-200">
            {/* Top Rule */}
            <div className="border-b-2 border-slate-800 dark:border-gray-700 pb-1.5 flex justify-between items-center text-[9px] font-mono text-slate-600 dark:text-gray-400 uppercase select-none">
              <span>EST. PRESS ARCHIVE</span>
              <span className="font-bold text-amber-700 dark:text-amber-400">{miniDate}</span>
            </div>

            {/* Central Masthead */}
            <div className="text-center my-auto">
              <span className="text-[8px] font-mono uppercase tracking-widest text-slate-400 dark:text-gray-500 block mb-0.5 select-none">
                SOURCE REPORT
              </span>
              <span className="font-serif text-2xl font-black uppercase text-slate-900 dark:text-white tracking-tight block truncate px-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-200">
                {publisherName}
              </span>
              <div className="w-12 h-0.5 bg-amber-500 mx-auto my-1.5 rounded-full"></div>
              <span className="text-[9px] font-mono text-slate-500 dark:text-gray-400 uppercase tracking-wider block select-none">
                NATIONAL EDUCATION DESK
              </span>
            </div>

            {/* Bottom Rule */}
            <div className="border-t border-slate-200 dark:border-gray-800 pt-1.5 flex justify-between text-[8px] font-mono text-slate-400 dark:text-gray-500 select-none">
              <span>SPECIAL DISPATCH</span>
              <span>PAGE 01</span>
            </div>
          </div>
        )}
      </div>
      <div className="p-6 flex flex-col flex-grow">
        <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-3 flex-shrink-0 min-w-0">
          <span className="inline-flex items-center whitespace-nowrap flex-shrink-0">
            <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{formattedDate}</span>
          </span>
          {article.source?.name && (
            <>
              <span className="mx-2 flex-shrink-0 text-gray-400 dark:text-gray-600 select-none">•</span>
              <Link
                href={article.source.url || '#'}
                prefetch={false}
                target="_blank"
                rel="noopener noreferrer"
                title={article.source.name}
                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors duration-200 inline-flex items-center min-w-0"
              >
                <svg className="w-4 h-4 mr-1.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
                <span className="truncate">{article.source.name}</span>
              </Link>
            </>
          )}
        </div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 line-clamp-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors duration-200 flex-shrink-0">
          {article.title}
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3 leading-relaxed flex-grow">
          {article.description}
        </p>
        <Link
          href={article.url || '#'}
          prefetch={false}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex self-start items-center text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 font-medium transition-all duration-200 group/link mt-auto flex-shrink-0"
        >
          Read more
          <svg
            className="w-4 h-4 ml-2 transform group-hover/link:translate-x-1 transition-transform duration-200"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M14 5l7 7m0 0l-7 7m7-7H3"
            />
          </svg>
        </Link>
      </div>
    </div>
  );
}

// Memo the component to prevent unnecessary re-renders
export default memo(NewsCard); 