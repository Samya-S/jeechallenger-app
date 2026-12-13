import ChemistryComponent from './ChemistryComponent';
import StructuredData from '@/components/common/StructuredData';
import { CHEMISTRY_FAQS } from '@/data/faq-data';
import { ogImageMeta } from '@/utils/og-metadata';
import { notesService } from '@/server/services/notes';
import { pyqsService } from '@/server/services/pyqs';

export const dynamic = 'force-dynamic';

const pageOg = ogImageMeta({
  title: 'Chemistry Study Notes & Resources',
  subtitle: 'Chapter study notes, formula sheets, periodic table & PYQs for JEE Main & Advanced',
  theme: 'chemistry',
  alt: 'Chemistry Study Notes & Resources for JEE',
});

export const metadata = {
  title: 'Chemistry Study Notes & Resources | JEE Challenger',
  description:
    'Master JEE Chemistry with chapter-wise revision notes, comprehensive formula sheets, Interactive Periodic Table, unit converter, and previous year questions (PYQs).',
  alternates: {
    canonical: '/chemistry',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Chemistry Study Notes & Resources | JEE Challenger',
    description:
      'Master JEE Chemistry with chapter-wise revision notes, comprehensive formula sheets, Interactive Periodic Table, unit converter, and previous year questions (PYQs).',
    url: '/chemistry',
    siteName: 'JEE Challenger',
    images: pageOg.images,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chemistry Study Notes & Resources | JEE Challenger',
    description:
      'Chapter-wise JEE Chemistry study notes, formula sheets, Periodic Table Explorer, and PYQs.',
    images: pageOg.twitterImages,
  },
};

export default async function ChemistryPage() {
  const [publishedNotes, syllabus] = await Promise.all([
    notesService.getNotesBySubject('chemistry'),
    pyqsService.getSyllabus().catch(() => null),
  ]);

  return (
    <>
      <StructuredData type="faq" data={CHEMISTRY_FAQS} />
      <StructuredData
        type="breadcrumb"
        data={{
          items: [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            { name: 'Chemistry', path: '/chemistry' },
          ],
        }}
      />
      <StructuredData
        type="learningResource"
        data={{
          name: 'JEE Chemistry Study Notes & Resources',
          description:
            'Chapter-wise JEE Chemistry study notes, formula sheets, interactive study tools, and PYQs',
          subject: 'Chemistry',
          learningResourceType: ['Study Notes', 'Formula Sheet', 'Interactive Resource', 'Previous Year Questions'],
        }}
      />

      <ChemistryComponent publishedNotes={publishedNotes} syllabus={syllabus} />
    </>
  );
}
