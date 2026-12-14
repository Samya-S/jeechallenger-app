import HomeComponent from "./HomeComponent";
import StructuredData from "@/components/common/StructuredData";
import { HOMEPAGE_FAQS } from "@/data/faq-data";
import { blogsService } from "@/server/services/blogs";
import { getBatchViewCounts } from "@/server/views-actions";

export default async function Home() {
  const blogs = (await blogsService.getAllBlogs()).slice(0, 3);
  const viewsMap = blogs.length > 0 ? await getBatchViewCounts(blogs.map((b) => b.slug)) : {};
  const latestArticles = blogs.map((b) => ({ ...b, views: viewsMap[b.slug] || 0 }));

  return (
    <>
      {/* Structured Data for SEO */}
      <StructuredData type="organization" />
      <StructuredData type="website" />
      <StructuredData type="faq" data={HOMEPAGE_FAQS} />
      <StructuredData 
        type="breadcrumb" 
        data={{
          items: [
            { name: "Home", path: "/" }
          ]
        }} 
      />
      
      <HomeComponent latestArticles={latestArticles} />
    </>
  );
}
