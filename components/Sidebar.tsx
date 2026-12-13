"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { GROUPS, PAGES } from "@/lib/content";

export function Sidebar() {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const current = PAGES.find((p) => pathname.replace(/\/$/, "") === `/docs/${p.slug}`);

  return (
    <aside className="side">
      <button type="button" className="side-toggle glass" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span>{current?.nav ?? "Documentation"}</span>
        <span aria-hidden>{open ? "×" : "☰"}</span>
      </button>
      <nav className="side-nav glass" data-open={open} aria-label="Documentation">
        {GROUPS.map((g) => (
          <div key={g} className="side-group">
            <h2>{g}</h2>
            <ul>
              {PAGES.filter((p) => p.group === g).map((p) => {
                const active = current?.slug === p.slug;
                const mono = /^[a-z]+( [a-z]+)?$/.test(p.nav) && p.nav === p.nav.toLowerCase();
                return (
                  <li key={p.slug}>
                    <Link href={`/docs/${p.slug}/`} aria-current={active ? "page" : undefined} className={mono ? "mono-link" : undefined} onClick={() => setOpen(false)}>
                      {p.nav}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
