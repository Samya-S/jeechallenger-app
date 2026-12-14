const jwt = require('jsonwebtoken');

function getBackendServiceToken() {
  const secret = process.env.BACKEND_SERVICE_SECRET;
  if (!secret) return null;
  return jwt.sign(
    { iss: 'jeechallenger-web', aud: 'backend-service' },
    secret,
    { algorithm: 'HS256', expiresIn: '60s' }
  );
}

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { getSiteUrl } = require('./config/site-url');

const BACKEND_API_URL = process.env.BACKEND_API_URL || 'https://backend-api.jeechallenger.com';

/**
 * Fetch published blog posts from Go backend
 */
async function getBlogRoutes() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(`${BACKEND_API_URL}/blogs`, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(getBackendServiceToken() ? { 'X-Internal-Token': getBackendServiceToken() } : {}),
      },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`[next-sitemap] Warning: Blogs API returned HTTP ${res.status}`);
      return [];
    }

    const json = await res.json();
    const blogs = Array.isArray(json?.blogs) ? json.blogs : [];

    return blogs
      .filter((blog) => blog && blog.slug)
      .map((blog) => ({
        loc: `/blog/${blog.slug}`,
        changefreq: 'weekly',
        priority: 0.8,
        lastmod: blog.date ? new Date(blog.date).toISOString() : new Date().toISOString(),
      }));
  } catch (error) {
    console.warn('[next-sitemap] Warning: Could not fetch blogs for sitemap:', error.message);
    return [];
  }
}

/**
 * Fetch dynamic question papers from PYQs API
 */
async function getPaperRoutes() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(`${BACKEND_API_URL}/papers/sitemap`, {
      signal: controller.signal,
      headers: { Accept: 'application/json', ...(getBackendServiceToken() ? { 'X-Internal-Token': getBackendServiceToken() } : {}) },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`[next-sitemap] Warning: Papers sitemap API returned HTTP ${res.status}`);
      return [];
    }

    const json = await res.json();
    const papers = json.data || [];

    return papers
      .filter((paper) => paper && paper.slug)
      .map((paper) => ({
        loc: `/paper/${paper.slug}`,
        changefreq: 'monthly',
        priority: 0.8,
        lastmod: paper.approved_at
          ? new Date(paper.approved_at).toISOString()
          : new Date().toISOString(),
      }));
  } catch (error) {
    console.warn('[next-sitemap] Warning: Could not fetch question papers for sitemap:', error.message);
    return [];
  }
}

/**
 * Fetch dynamic questions across all pages from PYQs API
 */
async function getQuestionRoutes() {
  try {
    const allQuestions = [];
    let page = 1;
    let totalPages = 1;

    // Fetch chunked pages sequentially (limit 10,000 per request)
    while (page <= totalPages) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      const res = await fetch(`${BACKEND_API_URL}/questions/sitemap?limit=10000&page=${page}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json', ...(getBackendServiceToken() ? { 'X-Internal-Token': getBackendServiceToken() } : {}) },
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        console.warn(`[next-sitemap] Warning: Questions sitemap API returned HTTP ${res.status} on page ${page}`);
        break;
      }

      const json = await res.json();
      const data = json.data || [];
      allQuestions.push(...data);

      totalPages = json.meta?.total_pages || 1;
      page++;
    }

    return allQuestions
      .filter((q) => q && q.slug)
      .map((q) => ({
        loc: `/question/${q.slug}`,
        changefreq: 'monthly',
        priority: 0.7,
        lastmod: q.approved_at
          ? new Date(q.approved_at).toISOString()
          : new Date().toISOString(),
      }));
  } catch (error) {
    console.warn('[next-sitemap] Warning: Could not fetch questions for sitemap:', error.message);
    return [];
  }
}

/**
 * Fetch published chapter study notes from Go backend
 */
async function getNoteRoutes() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(`${BACKEND_API_URL}/notes`, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(getBackendServiceToken() ? { 'X-Internal-Token': getBackendServiceToken() } : {}),
      },
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn(`[next-sitemap] Warning: Notes API returned HTTP ${res.status}`);
      return [];
    }

    const json = await res.json();
    const notesBySubject = json?.notes || {};
    const routes = [];

    for (const [subject, items] of Object.entries(notesBySubject)) {
      if (!Array.isArray(items)) continue;
      for (const note of items) {
        if (!note?.slug) continue;
        routes.push({
          loc: `/${subject}/notes/${note.slug}`,
          changefreq: 'weekly',
          priority: 0.85,
          lastmod: note.updatedAt
            ? new Date(note.updatedAt).toISOString()
            : new Date().toISOString(),
        });
      }
    }

    return routes;
  } catch (error) {
    console.warn('[next-sitemap] Warning: Could not fetch notes for sitemap:', error.message);
    return [];
  }
}

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: getSiteUrl(),
  generateRobotsTxt: true,
  changefreq: 'daily',
  priority: 0.7,
  exclude: [
    '/rss.xml',
    '/image-sitemap.xml',
    '/api/*',
    '/ai-tutor/chat/*',
    '/ai-tutor/[...not_found]',
    '/login',
    '/profile',
  ],
  generateIndexSitemap: true,
  sitemapSize: 10000,
  additionalPaths: async (config) => {
    const additional = [];

    // 1. Explicit Core Static Routes (in case Next.js build manifest excludes root groups)
    additional.push({
      loc: '/',
      changefreq: 'daily',
      priority: 1.0,
      lastmod: new Date().toISOString(),
    });
    additional.push({
      loc: '/blogs',
      changefreq: 'daily',
      priority: 0.8,
      lastmod: new Date().toISOString(),
    });

    // 2. Dynamic Blog Posts from Go backend
    const blogRoutes = await getBlogRoutes();
    additional.push(...blogRoutes);

    // 3. Dynamic PYQ Question Papers
    const paperRoutes = await getPaperRoutes();
    additional.push(...paperRoutes);

    // 4. Dynamic PYQ Questions
    const questionRoutes = await getQuestionRoutes();
    additional.push(...questionRoutes);

    // 5. Published Chapter Study Notes
    const noteRoutes = await getNoteRoutes();
    additional.push(...noteRoutes);

    return additional;
  },
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/*',
          '/ai-tutor/chat/*',
          '/profile',
        ],
      },
    ],
    additionalSitemaps: [
      `${getSiteUrl()}/image-sitemap.xml`,
    ],
  },
};
