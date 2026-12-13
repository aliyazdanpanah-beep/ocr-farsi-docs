import Link from "next/link";
import { notFound } from "next/navigation";
import { Blocks } from "@/components/Blocks";
import { getNeighbors, getPage, PAGES } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const page = getPage(slug);
  return page ? { title: page.title, description: page.lead } : {};
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const page = getPage(slug);
  if (!page) notFound();
  const { prev, next } = getNeighbors(slug);
  const latinTitle = /^parsextract/.test(page.title);

  return (
    <article>
      <div className="crumb">{page.group}</div>
      <h1 className={latinTitle ? "mono-title" : undefined}>
        {page.title}
      </h1>
      <p className="lead">{page.lead}</p>
      <Blocks blocks={page.blocks} />
      <nav className="pager" aria-label="Previous and next page">
        {prev ? (
          <Link href={`/docs/${prev.slug}/`} rel="prev">
            <small>Previous</small>
            <span>{prev.nav}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link href={`/docs/${next.slug}/`} rel="next" className="next">
            <small>Next</small>
            <span>{next.nav}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
