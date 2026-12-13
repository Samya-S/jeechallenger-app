import Breadcrumbs from '@/components/common/Breadcrumbs';
import FormulaSheets from '@/components/resources/FormulaSheets';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import StructuredData from '@/components/common/StructuredData';
import PhysicsFormulaData from '@/data/resources/physics-formula-data';
import { ogImageMeta } from '@/utils/og-metadata';

const pageOg = ogImageMeta({
  title: 'Physics Formula Sheets',
  subtitle: 'Chapter-wise JEE Main & Advanced equations, laws, and constants',
  theme: 'physics',
  alt: 'JEE Physics Formula Sheets',
});

export const metadata = {
  title: 'Physics Formula Sheets | JEE Challenger',
  description:
    'Complete chapter-wise JEE Physics formula sheets covering Mechanics, Electrodynamics, Optics, Thermodynamics, and Modern Physics with KaTeX equations and instant search.',
  alternates: { canonical: '/physics/formulas' },
  robots: { index: true, follow: true },
  openGraph: {
    title: 'Physics Formula Sheets | JEE Challenger',
    description:
      'Complete chapter-wise JEE Physics formula sheets covering Mechanics, Electrodynamics, Optics, Thermodynamics, and Modern Physics.',
    url: '/physics/formulas',
    siteName: 'JEE Challenger',
    images: pageOg.images,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Physics Formula Sheets | JEE Challenger',
    description:
      'Complete chapter-wise JEE Physics formula sheets for rapid JEE Main & Advanced revision.',
    images: pageOg.twitterImages,
  },
};

export default function PhysicsFormulasPage() {
  return (
    <div className="min-h-screen pb-20">
      <StructuredData
        type="breadcrumb"
        data={{
          items: [
            { name: 'Home', path: '/' },
            { name: 'Resources', path: '/resources' },
            { name: 'Physics', path: '/physics' },
            { name: 'Formula Sheets', path: '/physics/formulas' },
          ],
        }}
      />
      <StructuredData
        type="learningResource"
        data={{
          name: 'JEE Physics Formula Sheets',
          description:
            'Chapter-wise JEE Physics formula handbook with instant search and direct PYQ practice links.',
          subject: 'Physics',
          learningResourceType: ['Formula Sheet', 'Reference Guide'],
        }}
      />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 dark:from-blue-900 dark:to-purple-900 pb-14 sm:pb-16 pt-4">
        <Breadcrumbs
          crumbs={[
            { label: 'Resources', href: '/resources' },
            { label: 'Physics', href: '/physics' },
            { label: 'Formula Sheets', href: '/physics/formulas' },
          ]}
          hasBanner={true}
          className="pb-10"
        />
        <div className="flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-lg animate-fade-in">
              Physics Formula Sheets
            </h1>
            <p className="text-lg md:text-xl font-medium max-w-2xl mx-auto drop-shadow-md animate-fade-in-delay text-blue-100">
              High-yield equations, laws, and constants organized chapter-wise for rapid JEE revision.
            </p>
          </div>
        </div>

        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-blue-500/20 blur-3xl mix-blend-overlay"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-indigo-500/20 blur-3xl mix-blend-overlay"></div>
      </div>

      {/* Formula Sheets Board */}
      <div className="max-w-7xl mx-auto">
        <FormulaSheets formulaData={PhysicsFormulaData} colorTheme="blue" />
      </div>

      <ScrollToTopButton
        gradientColors="from-blue-600 to-purple-600"
        hoverColors="hover:from-blue-700 hover:to-purple-700"
      />
    </div>
  );
}
