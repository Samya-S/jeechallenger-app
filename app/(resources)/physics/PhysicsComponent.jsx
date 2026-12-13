import PYQandMoreSection from '@/components/resources/PYQandMoreSection';
import PhysicsFormulaData from '@/data/resources/physics-formula-data';
import SubjectNotesGrid from '@/components/resources/notes/SubjectNotesGrid';
import ScrollToTopButton from '@/components/ui/ScrollToTopButton';
import Breadcrumbs from '@/components/common/Breadcrumbs';
import Link from 'next/link';
import { Calculator, FileSpreadsheet } from 'lucide-react';

const PhysicsComponent = ({ publishedNotes = [], syllabus = null }) => {
  return (
    <div>
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 dark:from-blue-900 dark:to-purple-900 pb-20 pt-4">
        <Breadcrumbs
          crumbs={[
            { label: 'Resources', href: '/resources' },
            { label: 'Physics', href: '/physics' },
          ]}
          hasBanner={true}
          className="pb-12"
        />
        <div className="flex items-center justify-center">
          <div className="text-center text-white px-4">
            <h1 className="text-5xl md:text-7xl font-bold mb-4 drop-shadow-lg animate-fade-in">
              Physics
            </h1>
            <p className="text-xl md:text-2xl font-medium max-w-2xl mx-auto drop-shadow-md animate-fade-in-delay">
              Chapter-wise study notes, formula sheets, and interactive tools for JEE Main &amp; Advanced
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Chapter Study Notes Grid (with Show Archived toggle) */}
        <SubjectNotesGrid
          subject="physics"
          colorTheme="blue"
          formulaChapters={PhysicsFormulaData}
          publishedNotes={publishedNotes}
          syllabus={syllabus}
        />

        {/* Formula Sheets & Interactive Study Tools */}
        <section className="py-10">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Formula Sheets &amp; Interactive Tools
            </h2>
            <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Quick equation lookup and unit conversions built for rapid problem solving.
            </p>
            <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mt-5 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              href="/physics/formulas"
              className="group block relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-700 to-cyan-700 dark:from-indigo-900 dark:to-cyan-900 p-8 transition-transform duration-300 hover:scale-[1.02] shadow-xl hover:shadow-2xl"
            >
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white opacity-10 group-hover:scale-150 transition-transform duration-700 ease-out blur-3xl"></div>
              <div className="relative z-10 flex items-center gap-4 h-full">
                <div className="bg-white/20 p-3.5 rounded-2xl backdrop-blur-sm shrink-0">
                  <FileSpreadsheet className="w-8 h-8 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white mb-1">Physics Formula Sheets</h3>
                  <p className="text-blue-100/90 text-sm leading-relaxed">Searchable chapter-wise equations, laws, and constants with KaTeX rendering.</p>
                </div>
              </div>
            </Link>

            <Link
              href="/physics/unit-converter"
              className="group block relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 dark:from-blue-900 dark:to-purple-900 p-8 transition-transform duration-300 hover:scale-[1.02] shadow-xl hover:shadow-2xl"
            >
              <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-white opacity-10 group-hover:scale-150 transition-transform duration-700 ease-out blur-3xl"></div>
              <div className="relative z-10 flex items-center gap-4 h-full">
                <div className="bg-white/20 p-3.5 rounded-2xl backdrop-blur-sm shrink-0">
                  <Calculator className="w-8 h-8 text-white" />
                </div>
                <div className="text-left">
                  <h3 className="text-xl font-bold text-white mb-1">Interactive Unit Converter</h3>
                  <p className="text-blue-100/90 text-sm leading-relaxed">Instantly convert Force, Energy, Pressure and more for JEE calculations.</p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Additional Sections */}
        <div className="pb-8">
          <PYQandMoreSection />
        </div>
      </div>

      {/* Floating Action Button */}
      <ScrollToTopButton
        gradientColors="from-blue-600 to-purple-600"
        hoverColors="hover:from-blue-700 hover:to-purple-700"
      />
    </div>
  );
};

export default PhysicsComponent;
