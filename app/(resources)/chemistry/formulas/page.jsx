import Breadcrumbs from '@/components/common/Breadcrumbs';
import FormulaSheets from '@/components/resources/FormulaSheets';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import StructuredData from '@/components/common/StructuredData';
import ChemistryFormulaData from '@/data/resources/chemistry-formula-data';
import { ogImageMeta } from '@/utils/og-metadata';

const pageOg = ogImageMeta({
  title: 'Chemistry Formula Sheets',
  subtitle: 'Chapter-wise JEE Main & Advanced reactions, equations, and trends',
  theme: 'chemistry',
  alt: 'JEE Chemistry Formula Sheets',
});

export const metadata = {
  title: 'Chemistry Formula Sheets | JEE Challenger',
  description:
    'Complete chapter-wise JEE Chemistry formula and reaction sheets covering Physical, Inorganic, and Organic Chemistry with KaTeX equations and instant search.',
  alternates: { canonical: '/chemistry/formulas' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Chemistry Formula Sheets | JEE Challenger',
    description:
      'Complete chapter-wise JEE Chemistry formula and reaction sheets covering Physical, Inorganic, and Organic Chemistry.',
    url: '/chemistry/formulas',
    siteName: 'JEE Challenger',
    images: pageOg.images,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Chemistry Formula Sheets | JEE Challenger',
    description:
      'Complete chapter-wise JEE Chemistry formula and reaction sheets for rapid JEE Main & Advanced revision.',
    images: pageOg.twitterImages,
  },
};

export default function ChemistryFormulasPage() {
  return (
    <div className="min-h-screen pb-20">
      <StructuredData
        type="breadcrumb"
        data={{
          items: [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            { name: 'Chemistry', path: '/chemistry' },
            { name: 'Formula Sheets', path: '/chemistry/formulas' },
          ],
        }}
      />
      <StructuredData
        type="learningResource"
        data={{
          name: 'JEE Chemistry Formula Sheets',
          description:
            'Chapter-wise JEE Chemistry formula and reaction handbook with instant search and direct PYQ practice links.',
          subject: 'Chemistry',
          learningResourceType: ['Formula Sheet', 'Reference Guide'],
        }}
      />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-green-600 via-green-700 to-teal-700 dark:from-green-900 dark:to-teal-900 pb-14 sm:pb-16 pt-4">
        <Breadcrumbs
          crumbs={[
            { label: 'Resources', href: '/resources' },
            { label: 'Chemistry', href: '/chemistry' },
            { label: 'Formula Sheets', href: '/chemistry/formulas' },
          ]}
          hasBanner={true}
          className="pb-10"
        />
        <div className="flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg animate-fade-in">
              Chemistry Formula Sheets
            </h1>
            <p className="text-lg md:text-xl font-medium max-w-2xl mx-auto drop-shadow-md animate-fade-in-delay text-green-100">
              Physical chemistry equations, organic named reactions, and periodic trends organized chapter-wise.
            </p>
          </div>
        </div>
      </div>

      {/* Formula Sheets Board */}
      <div className="max-w-7xl mx-auto">
        <FormulaSheets formulaData={ChemistryFormulaData} colorTheme="green" />
      </div>

      <ScrollToTopButton
        gradientColors="from-green-600 to-teal-600"
        hoverColors="hover:from-green-700 hover:to-teal-700"
      />
    </div>
  );
}
