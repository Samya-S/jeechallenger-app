import SubjectNoteDetailPage, {
  generateSubjectNoteMetadata,
} from '@/components/resources/notes/SubjectNoteDetailPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return generateSubjectNoteMetadata('physics', slug);
}

export default async function PhysicsNoteDetailPage({ params }) {
  const { slug } = await params;
  return <SubjectNoteDetailPage subject="physics" slug={slug} />;
}
