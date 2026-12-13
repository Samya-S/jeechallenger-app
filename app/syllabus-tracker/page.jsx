import { Suspense } from 'react';
import SyllabusTrackerComponent from './SyllabusTrackerComponent';
import StructuredData from '@/components/common/StructuredData';
import { SYLLABUS_TRACKER_FAQS } from '@/data/faq-data';
import { ogImageMeta } from '@/utils/og-metadata';
import { pyqsService } from '@/server/services/pyqs';

const pageOg = ogImageMeta({
  title: 'Syllabus Tracker',
  subtitle: 'Track Theory, PYQs & Revision for JEE Main & Advanced',
  theme: 'syllabus',
  alt: 'JEE Syllabus Tracker - Track Your Preparation Progress',
});

export const metadata = {
  title: 'Syllabus Tracker | JEE Challenger',
  description: 'Track your JEE Main & Advanced preparation across all 88 active chapters (Physics 29, Chemistry 32, Mathematics 27). Filter by JEE Main, JEE Advanced, or Combined syllabus and monitor Theory, PYQs & Revision.',
  alternates: {
    canonical: '/syllabus-tracker',
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Syllabus Tracker | JEE Challenger',
    description: 'Track your JEE Main & Advanced preparation across all 88 active chapters (Physics 29, Chemistry 32, Mathematics 27). Filter by JEE Main, JEE Advanced, or Combined syllabus and monitor Theory, PYQs & Revision.',
    url: '/syllabus-tracker',
    siteName: "JEE Challenger",
    images: pageOg.images,
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Syllabus Tracker | JEE Challenger',
    description: 'Track your JEE Main & Advanced preparation across all 88 active chapters (Physics 29, Chemistry 32, Mathematics 27). Filter by JEE Main, JEE Advanced, or Combined syllabus and monitor Theory, PYQs & Revision.',
    images: pageOg.twitterImages,
  },
};

export default async function SyllabusTrackerPage() {
  const taxonomy = await pyqsService.getSyllabus();

  return (
    <>
      {/* Structured Data for SEO */}
      <StructuredData type="faq" data={SYLLABUS_TRACKER_FAQS} />
      <StructuredData 
        type="breadcrumb" 
        data={{
          items: [
            { name: "Home", path: "/" },
            { name: "Syllabus Tracker", path: "/syllabus-tracker" }
          ]
        }} 
      />
      <StructuredData 
        type="softwareApplication" 
        data={{
          name: "JEE Syllabus Tracker",
          description: "Free online progress tracking tool for JEE Main & Advanced covering Physics (29), Chemistry (32), and Mathematics (27) active chapters",
          price: "0",
          features: [
            "JEE Main & Advanced Exam Target Filters",
            "Theory Progress Tracking",
            "PYQ Completion Tracking",
            "Revision Status Monitor",
            "Visual Progress Indicators",
            "Export/Import Data",
            "Local Storage"
          ]
        }} 
      />
      
      <Suspense fallback={
        <div className="py-24 flex items-center justify-center [main:has(&)]:min-h-0">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      }>
        <SyllabusTrackerComponent taxonomy={taxonomy} />
      </Suspense>
    </>
  );
}
