/**
 * NOTE: Static JEE chapter/tag lists were removed from frontend repositories as part of the v2 SSOT architecture.
 * The canonical syllabus taxonomy is served by jeechallenger-backend (`GET /syllabus`) and fetched in Server Components
 * via `pyqsService.getSyllabus()`.
 *
 * Pure helper utilities live in `@/utils/syllabus-helpers`.
 */
export * from '@/utils/syllabus-helpers';
