import Link from "next/link";
import { GROUPS, PAGES } from "@/lib/content";

export const metadata = { title: "Documentation" };

export default function DocsIndex() {
  return (
    <article>
      <h1>Documentation</h1>
      <p className="lead">Install guide, every CLI command and all configuration for ParsExtract.</p>
      {GROUPS.map((g) => (
        <section key={g} className="idx-group">
          <h3>{g}</h3>
          <ul className="plain">
            {PAGES.filter((p) => p.group === g).map((p) => (
              <li key={p.slug}>
                <Link href={`/docs/${p.slug}/`}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
