import { attachServiceToken } from './internal-token';
import { BACKEND_API_URL } from './pyqs';

/**
 * Unified Study Notes Service Client
 * Fetches protected MDX revision notes from the Go backend using M2M X-Internal-Token.
 */
export const notesService = {
  /**
   * Lists metadata for all published notes grouped by subject.
   * @param {RequestInit} fetchOptions
   */
  async getAllNotes(fetchOptions = {}) {
    try {
      const headers = attachServiceToken(new Headers(fetchOptions.headers), 'backend-service');
      const res = await fetch(`${BACKEND_API_URL}/notes`, {
        headers,
        next: { revalidate: 86400, tags: ['notes'] },
        ...fetchOptions,
      });

      if (!res.ok) {
        console.error(`[notesService] Failed to list all notes: ${res.status}`);
        return {};
      }

      const json = await res.json();
      return json?.notes && typeof json.notes === 'object' ? json.notes : {};
    } catch (err) {
      console.error('[notesService] Error listing all notes:', err);
      return {};
    }
  },

  /**
   * Lists metadata for all published notes in a subject.
   * @param {'physics' | 'chemistry' | 'mathematics'} subject
   * @param {RequestInit} fetchOptions
   */
  async getNotesBySubject(subject, fetchOptions = {}) {
    const cleanSubject = String(subject || '').toLowerCase().trim();
    if (!cleanSubject) return [];

    try {
      const headers = attachServiceToken(new Headers(fetchOptions.headers), 'backend-service');
      const res = await fetch(`${BACKEND_API_URL}/notes?subject=${encodeURIComponent(cleanSubject)}`, {
        headers,
        next: { revalidate: 86400, tags: ['notes', `notes:${cleanSubject}`] },
        ...fetchOptions,
      });

      if (!res.ok) {
        console.error(`[notesService] Failed to list notes for "${cleanSubject}": ${res.status}`);
        return [];
      }

      const json = await res.json();
      return Array.isArray(json?.notes) ? json.notes : [];
    } catch (err) {
      console.error(`[notesService] Error listing notes for "${cleanSubject}":`, err);
      return [];
    }
  },

  /**
   * Fetches a single chapter study note (metadata + MDX content) by subject and slug.
   * @param {'physics' | 'chemistry' | 'mathematics'} subject
   * @param {string} slug
   * @param {RequestInit} fetchOptions
   */
  async getNoteBySlug(subject, slug, fetchOptions = {}) {
    const cleanSubject = String(subject || '').toLowerCase().trim();
    const cleanSlug = String(slug || '').toLowerCase().trim();
    if (!cleanSubject || !cleanSlug) return null;

    try {
      const headers = attachServiceToken(new Headers(fetchOptions.headers), 'backend-service');
      const res = await fetch(
        `${BACKEND_API_URL}/notes/${encodeURIComponent(cleanSubject)}/${encodeURIComponent(cleanSlug)}`,
        {
          headers,
          next: { revalidate: 86400, tags: ['notes', `notes:${cleanSubject}:${cleanSlug}`] },
          ...fetchOptions,
        }
      );

      if (!res.ok) {
        return null;
      }

      const json = await res.json();
      return json?.note || null;
    } catch (err) {
      console.error(`[notesService] Error fetching note "${cleanSubject}/${cleanSlug}":`, err);
      return null;
    }
  },
};
