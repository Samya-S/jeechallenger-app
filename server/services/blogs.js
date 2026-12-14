import { attachServiceToken } from './internal-token';
import { BACKEND_API_URL } from './pyqs';

/**
 * Unified Blogs Service Client
 * Fetches protected MDX blog posts from the Go backend using M2M X-Internal-Token.
 */
export const blogsService = {
  /**
   * Lists metadata for all published blog posts (sorted newest-first by backend).
   * @param {RequestInit} fetchOptions
   */
  async getAllBlogs(fetchOptions = {}) {
    try {
      const headers = attachServiceToken(new Headers(fetchOptions.headers), 'backend-service');
      const res = await fetch(`${BACKEND_API_URL}/blogs`, {
        headers,
        next: { revalidate: 86400, tags: ['blogs'] },
        ...fetchOptions,
      });

      if (!res.ok) {
        console.error(`[blogsService] Failed to list blogs: ${res.status}`);
        return [];
      }

      const json = await res.json();
      return Array.isArray(json?.blogs) ? json.blogs : [];
    } catch (err) {
      console.error('[blogsService] Error listing blogs:', err);
      return [];
    }
  },

  /**
   * Fetches a single blog post (metadata + MDX content) by slug.
   * @param {string} slug
   * @param {RequestInit} fetchOptions
   */
  async getBlogBySlug(slug, fetchOptions = {}) {
    const cleanSlug = String(slug || '').toLowerCase().trim();
    if (!cleanSlug) return null;

    try {
      const headers = attachServiceToken(new Headers(fetchOptions.headers), 'backend-service');
      const res = await fetch(
        `${BACKEND_API_URL}/blogs/${encodeURIComponent(cleanSlug)}`,
        {
          headers,
          next: { revalidate: 86400, tags: ['blogs', `blogs:${cleanSlug}`] },
          ...fetchOptions,
        }
      );

      if (!res.ok) {
        return null;
      }

      const json = await res.json();
      return json?.blog || null;
    } catch (err) {
      console.error(`[blogsService] Error fetching blog "${cleanSlug}":`, err);
      return null;
    }
  },
};
