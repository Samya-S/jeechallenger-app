import SubjectNoteDetailPage, {
  generateSubjectNoteMetadata,
} from '@/components/resources/notes/SubjectNoteDetailPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return generateSubjectNoteMetadata('mathematics', slug);
}

export default async function MathematicsNoteDetailPage({ params }) {
  const { slug } = await params;
  return <SubjectNoteDetailPage subject="mathematics" slug={slug} />;
}
