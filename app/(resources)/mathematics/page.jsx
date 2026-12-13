import MathematicsComponent from './MathematicsComponent';
import StructuredData from '@/components/common/StructuredData';
import { MATHEMATICS_FAQS } from '@/data/faq-data';
import { ogImageMeta } from '@/utils/og-metadata';
import { notesService } from '@/server/services/notes';
import { pyqsService } from '@/server/services/pyqs';

export const dynamic = 'force-dynamic';

const pageOg = ogImageMeta({
  title: 'Mathematics Study Notes & Resources',
  subtitle: 'Chapter study notes, formula sheets, unit converter & PYQs for JEE Main & Advanced',
  theme: 'mathematics',
  alt: 'Mathematics Study Notes & Resources for JEE',
});

export const metadata = {
  title: 'Mathematics Study Notes & Resources | JEE Challenger',
  description:
    'Master JEE Mathematics with chapter-wise revision notes, comprehensive formula sheets, interactive unit converter, and previous year questions (PYQs) for JEE Main & Advanced.',
  alternates: {
    canonical: '/mathematics',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Mathematics Study Notes & Resources | JEE Challenger',
    description:
      'Master JEE Mathematics with chapter-wise revision notes, comprehensive formula sheets, interactive unit converter, and previous year questions (PYQs).',
    url: '/mathematics',
    siteName: 'JEE Challenger',
    images: pageOg.images,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mathematics Study Notes & Resources | JEE Challenger',
    description:
      'Chapter-wise JEE Mathematics study notes, formula sheets, unit converter, and PYQs.',
    images: pageOg.twitterImages,
  },
};

export default async function MathematicsPage() {
  const [publishedNotes, syllabus] = await Promise.all([
    notesService.getNotesBySubject('mathematics'),
    pyqsService.getSyllabus().catch(() => null),
  ]);

  return (
    <>
      <StructuredData type="faq" data={MATHEMATICS_FAQS} />
      <StructuredData
        type="breadcrumb"
        data={{
          items: [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            { name: 'Mathematics', path: '/mathematics' },
          ],
        }}
      />
      <StructuredData
        type="learningResource"
        data={{
          name: 'JEE Mathematics Study Notes & Resources',
          description:
            'Chapter-wise JEE Mathematics study notes, formula sheets, interactive study tools, and PYQs',
          subject: 'Mathematics',
          learningResourceType: ['Study Notes', 'Formula Sheet', 'Interactive Resource', 'Previous Year Questions'],
        }}
      />

      <MathematicsComponent publishedNotes={publishedNotes} syllabus={syllabus} />
    </>
  );
}
