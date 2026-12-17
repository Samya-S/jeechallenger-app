import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import 'katex/dist/katex.min.css';
import { ArrowLeft, ExternalLink, User } from 'lucide-react';

import { getSiteUrl } from '@/config/site-url';
import BlogPostClient from './BlogPostClient';
import BlogHeader from './components/BlogHeader';
import BlogCTA from './components/BlogCTA';
import { getMarkdownComponents } from './components/markdownComponents';
import Breadcrumbs from '@/components/common/Breadcrumbs';

export default function BlogPostComponent({ post }) {
  if (!post) return null;

  const shareUrl = `${getSiteUrl()}/blog/${post.slug}`;

  // Check if article has math from frontmatter
  const hasMath = post.hasMath === true;
  const safeAuthorUrl =
    typeof post.authorUrl === 'string' && /^https?:\/\//i.test(post.authorUrl.trim())
      ? post.authorUrl.trim()
      : null;
  const externalRel =
    post.postType === 'sponsored'
      ? 'noopener noreferrer sponsored'
      : post.postType === 'guest'
        ? 'noopener noreferrer nofollow'
        : 'noopener noreferrer';

  // Configure plugins based on frontmatter setting (same as AI tutor)
  const remarkPlugins = hasMath ? [remarkGfm, remarkMath] : [remarkGfm];
  const rehypePlugins = hasMath ? [rehypeSlug, rehypeKatex] : [rehypeSlug];

  return (
    <>
      <BlogPostClient 
        content={post.content}
        breadcrumbs={
          <Breadcrumbs 
            crumbs={[
              { label: 'Blogs', href: '/blogs' },
              { label: post.title, href: `/blog/${post.slug}` }
            ]} 
            className="mb-8"
          />
        }
        header={
          <BlogHeader
            post={post}
            shareTitle={post.title}
            shareUrl={shareUrl}
          />
        }
      >

        {/* Article Content - Server-rendered markdown */}
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)] p-8 md:p-12 border border-slate-200 dark:border-gray-800 ring-1 ring-black/[0.03] dark:ring-white/[0.06]">
          <ReactMarkdown
            remarkPlugins={remarkPlugins}
            rehypePlugins={rehypePlugins}
            components={getMarkdownComponents({ postType: post.postType })}
            skipHtml={false}
          >
            {post.content}
          </ReactMarkdown>
        </div>

        {(post.authorBio || safeAuthorUrl) && (
          <section className="mt-8 rounded-2xl bg-slate-50 dark:bg-gray-900/80 border border-slate-200 dark:border-gray-800 p-6 md:p-8">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 flex items-center justify-center">
                <User size={20} />
              </div>
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                    About the Author
                  </span>
                  {post.author && (
                    <span className="text-sm font-bold text-gray-900 dark:text-white">
                      · {post.author}
                    </span>
                  )}
                </div>
                {post.authorBio && (
                  <p className="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                    {post.authorBio}
                  </p>
                )}
                {safeAuthorUrl && (
                  <a
                    href={safeAuthorUrl}
                    target="_blank"
                    rel={externalRel}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>{post.sponsorName || post.author || 'Visit Author Website'}</span>
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        <BlogCTA />

        {/* Back to Blogs */}
        <div className="mt-12 text-center">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:gap-3 transition-all font-medium"
          >
            <ArrowLeft size={18} />
            Back to All Articles
          </Link>
        </div>
      </BlogPostClient>
    </>
  );
}
