import SubjectNoteDetailPage, {
  generateSubjectNoteMetadata,
} from '@/components/resources/notes/SubjectNoteDetailPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return generateSubjectNoteMetadata('chemistry', slug);
}

export default async function ChemistryNoteDetailPage({ params }) {
  const { slug } = await params;
  return <SubjectNoteDetailPage subject="chemistry" slug={slug} />;
}
