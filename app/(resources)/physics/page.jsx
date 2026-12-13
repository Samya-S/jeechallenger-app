import PhysicsComponent from './PhysicsComponent';
import StructuredData from '@/components/common/StructuredData';
import { PHYSICS_FAQS } from '@/data/faq-data';
import { ogImageMeta } from '@/utils/og-metadata';
import { notesService } from '@/server/services/notes';
import { pyqsService } from '@/server/services/pyqs';

export const dynamic = 'force-dynamic';

const pageOg = ogImageMeta({
  title: 'Physics Study Notes & Resources',
  subtitle: 'Chapter study notes, formula sheets, unit converter & PYQs for JEE Main & Advanced',
  theme: 'physics',
  alt: 'Physics Study Notes & Resources for JEE',
});

export const metadata = {
  title: 'Physics Study Notes & Resources | JEE Challenger',
  description:
    'Master JEE Physics with chapter-wise revision notes, comprehensive formula sheets, interactive unit converter, and previous year questions (PYQs) for JEE Main & Advanced.',
  alternates: {
    canonical: '/physics',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Physics Study Notes & Resources | JEE Challenger',
    description:
      'Master JEE Physics with chapter-wise revision notes, comprehensive formula sheets, interactive unit converter, and previous year questions (PYQs).',
    url: '/physics',
    siteName: 'JEE Challenger',
    images: pageOg.images,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Physics Study Notes & Resources | JEE Challenger',
    description:
      'Chapter-wise JEE Physics study notes, formula sheets, unit converter, and PYQs.',
    images: pageOg.twitterImages,
  },
};

export default async function PhysicsPage() {
  const [publishedNotes, syllabus] = await Promise.all([
    notesService.getNotesBySubject('physics'),
    pyqsService.getSyllabus().catch(() => null),
  ]);

  return (
    <>
      <StructuredData type="faq" data={PHYSICS_FAQS} />
      <StructuredData
        type="breadcrumb"
        data={{
          items: [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            { name: 'Physics', path: '/physics' },
          ],
        }}
      />
      <StructuredData
        type="learningResource"
        data={{
          name: 'JEE Physics Study Notes & Resources',
          description:
            'Chapter-wise JEE Physics study notes, formula sheets, interactive study tools, and PYQs',
          subject: 'Physics',
          learningResourceType: ['Study Notes', 'Formula Sheet', 'Interactive Resource', 'Previous Year Questions'],
        }}
      />
      <PhysicsComponent publishedNotes={publishedNotes} syllabus={syllabus} />
    </>
  );
}
