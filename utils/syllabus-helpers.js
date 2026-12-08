/**
 * Pure syllabus helper functions operating on the backend SSOT taxonomy (`GET /syllabus`).
 * Contains ZERO hardcoded chapter or tag lists.
 */

const SUBJECT_UI_META = {
  physics: { name: 'Physics', color: 'blue', icon: '⚛️' },
  chemistry: { name: 'Chemistry', color: 'green', icon: '🧪' },
  mathematics: { name: 'Mathematics', color: 'purple', icon: '📐' },
};

export function normalizeSubjectKey(subject) {
  return String(subject || '').trim().toLowerCase();
}

export function chapterMatchesScope(chapter, scope = 'combined') {
  const scopes = Array.isArray(chapter?.exam_scope) ? chapter.exam_scope : [];
  switch (scope) {
    case 'JEE_MAIN':
      return scopes.includes('JEE_MAIN');
    case 'JEE_ADVANCED':
      return scopes.includes('JEE_ADVANCED');
    case 'ARCHIVE':
      return scopes.includes('ARCHIVE');
    case 'all':
    case 'ALL':
      return true;
    case 'combined':
    case 'MAIN_AND_ADVANCED':
    default:
      return scopes.includes('JEE_MAIN') || scopes.includes('JEE_ADVANCED');
  }
}

export function tagMatchesScope(tag, scope = 'combined') {
  const scopes = Array.isArray(tag?.exam_scope) ? tag.exam_scope : [];
  switch (scope) {
    case 'JEE_MAIN':
      return scopes.includes('JEE_MAIN');
    case 'JEE_ADVANCED':
      return scopes.includes('JEE_ADVANCED');
    case 'ARCHIVE':
      return scopes.includes('ARCHIVE');
    case 'all':
    case 'ALL':
      return true;
    case 'combined':
    case 'MAIN_AND_ADVANCED':
    default:
      return scopes.includes('JEE_MAIN') || scopes.includes('JEE_ADVANCED');
  }
}

export function getChapterMap(taxonomy) {
  const map = {};
  for (const ch of taxonomy?.chapters || []) {
    map[ch.id] = ch;
  }
  return map;
}

export function getTagMap(taxonomy) {
  const map = {};
  for (const tag of taxonomy?.tags || []) {
    map[tag.id] = tag;
  }
  return map;
}

export function getScopedChapters(taxonomy, scope = 'combined', subject = 'ALL') {
  const subjKey = normalizeSubjectKey(subject);
  const filterBySubject = subjKey && subjKey !== 'all';

  return (taxonomy?.chapters || []).filter((ch) => {
    if (filterBySubject && ch.subject !== subjKey) return false;
    return chapterMatchesScope(ch, scope);
  });
}

export function getScopedTags(taxonomy, scope = 'combined', subject = 'ALL', chapterId = 'ALL') {
  const subjKey = normalizeSubjectKey(subject);
  const filterBySubject = subjKey && subjKey !== 'all';
  const hasChapter = chapterId && chapterId !== 'ALL';

  const base = (taxonomy?.tags || []).filter((tag) => {
    if (filterBySubject && tag.subject !== subjKey) return false;
    return tagMatchesScope(tag, scope);
  });

  if (!hasChapter) return base;

  const primary = [];
  const related = [];
  const rest = [];
  for (const tag of base) {
    if (tag.primary_chapter_id === chapterId) {
      primary.push(tag);
    } else if (Array.isArray(tag.related_chapter_ids) && tag.related_chapter_ids.includes(chapterId)) {
      related.push(tag);
    } else {
      rest.push(tag);
    }
  }
  return [...primary, ...related, ...rest];
}

export function buildScopedSyllabusData(taxonomy, scope = 'combined') {
  const result = {};
  for (const subj of taxonomy?.subjects || []) {
    const subjId = subj.id;
    const ui = SUBJECT_UI_META[subjId] || { name: subj.name, color: 'blue', icon: '📚' };
    const chapters = (taxonomy?.chapters || [])
      .filter((ch) => ch.subject === subjId && chapterMatchesScope(ch, scope))
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    result[subjId] = {
      name: subj.name || ui.name,
      color: ui.color,
      icon: ui.icon,
      units: subj.units || [],
      chapters,
    };
  }
  return result;
}

/**
 * Deterministically upgrades any legacy v1 progress keys in localStorage or imported JSON
 * to canonical v2 chapter IDs using inheritance for splits and OR semantics for merges.
 */
export function normalizeProgressV1ToV2(taxonomy, rawProgress) {
  const normalized = { physics: {}, chemistry: {}, mathematics: {} };
  if (!rawProgress || typeof rawProgress !== 'object') {
    return { progress: normalized, changed: false };
  }

  const chapterById = getChapterMap(taxonomy);
  const v1Chapters = taxonomy?.v1_to_v2?.chapters || {};
  let changed = false;

  const mergeMilestone = (subj, cid, m) => {
    if (!subj || !m || typeof m !== 'object') return;
    if (!normalized[subj]) normalized[subj] = {};
    const prev = normalized[subj][cid] || { theory: false, pyqs: false, revision: false };
    normalized[subj][cid] = {
      theory: Boolean(prev.theory || m.theory),
      pyqs: Boolean(prev.pyqs || m.pyqs),
      revision: Boolean(prev.revision || m.revision),
    };
  };

  for (const [subj, chapMap] of Object.entries(rawProgress)) {
    if (!chapMap || typeof chapMap !== 'object') continue;
    for (const [rawId, milestone] of Object.entries(chapMap)) {
      if (chapterById[rawId]) {
        mergeMilestone(chapterById[rawId].subject, rawId, milestone);
        continue;
      }
      const mappedIds = v1Chapters[rawId];
      if (Array.isArray(mappedIds) && mappedIds.length > 0) {
        changed = true;
        for (const targetId of mappedIds) {
          const targetChap = chapterById[targetId];
          mergeMilestone(targetChap ? targetChap.subject : subj, targetId, milestone);
        }
        continue;
      }
      mergeMilestone(subj, rawId, milestone);
    }
  }

  return { progress: normalized, changed };
}
