import { notFound } from "next/navigation";
import { SectionRenderer } from "@/components/section-renderer";
import { getPageBySlug } from "@/lib/contentful";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = await getPageBySlug(slug);
  if (!page) notFound();
  return <main><h1>{page.title}</h1><SectionRenderer sections={page.sections} /></main>;
}
