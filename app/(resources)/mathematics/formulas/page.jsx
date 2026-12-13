import Breadcrumbs from '@/components/common/Breadcrumbs';
import FormulaSheets from '@/components/resources/FormulaSheets';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import StructuredData from '@/components/common/StructuredData';
import MathematicsFormulaData from '@/data/resources/mathematics-formula-data';
import { ogImageMeta } from '@/utils/og-metadata';

const pageOg = ogImageMeta({
  title: 'Mathematics Formula Sheets',
  subtitle: 'Chapter-wise JEE Main & Advanced identities, theorems, and calculus formulas',
  theme: 'mathematics',
  alt: 'JEE Mathematics Formula Sheets',
});

export const metadata = {
  title: 'Mathematics Formula Sheets | JEE Challenger',
  description:
    'Complete chapter-wise JEE Mathematics formula sheets covering Algebra, Trigonometry, Coordinate Geometry, Calculus, and Vectors & 3D with KaTeX rendering.',
  alternates: { canonical: '/mathematics/formulas' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Mathematics Formula Sheets | JEE Challenger',
    description:
      'Complete chapter-wise JEE Mathematics formula sheets covering Algebra, Trigonometry, Coordinate Geometry, Calculus, and Vectors & 3D.',
    url: '/mathematics/formulas',
    siteName: 'JEE Challenger',
    images: pageOg.images,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Mathematics Formula Sheets | JEE Challenger',
    description:
      'Complete chapter-wise JEE Mathematics formula sheets for rapid JEE Main & Advanced revision.',
    images: pageOg.twitterImages,
  },
};

export default function MathematicsFormulasPage() {
  return (
    <div className="min-h-screen pb-20">
      <StructuredData
        type="breadcrumb"
        data={{
          items: [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            { name: 'Mathematics', path: '/mathematics' },
            { name: 'Formula Sheets', path: '/mathematics/formulas' },
          ],
        }}
      />
      <StructuredData
        type="learningResource"
        data={{
          name: 'JEE Mathematics Formula Sheets',
          description:
            'Chapter-wise JEE Mathematics formula handbook with instant search and direct PYQ practice links.',
          subject: 'Mathematics',
          learningResourceType: ['Formula Sheet', 'Reference Guide'],
        }}
      />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-purple-600 via-purple-700 to-pink-700 dark:from-purple-900 dark:to-pink-900 pb-14 sm:pb-16 pt-4">
        <Breadcrumbs
          crumbs={[
            { label: 'Resources', href: '/resources' },
            { label: 'Mathematics', href: '/mathematics' },
            { label: 'Formula Sheets', href: '/mathematics/formulas' },
          ]}
          hasBanner={true}
          className="pb-10"
        />
        <div className="flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg animate-fade-in">
              Mathematics Formula Sheets
            </h1>
            <p className="text-lg md:text-xl font-medium max-w-2xl mx-auto drop-shadow-md animate-fade-in-delay text-purple-100">
              High-yield identities, theorems, and standard integrals organized chapter-wise.
            </p>
          </div>
        </div>
      </div>

      {/* Formula Sheets Board */}
      <div className="max-w-7xl mx-auto">
        <FormulaSheets formulaData={MathematicsFormulaData} colorTheme="purple" />
      </div>

      <ScrollToTopButton
        gradientColors="from-purple-600 to-pink-600"
        hoverColors="hover:from-purple-700 hover:to-pink-700"
      />
    </div>
  );
}
