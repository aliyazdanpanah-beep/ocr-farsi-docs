import Link from "next/link";
import { SITE } from "@/lib/site";
import { ThemeToggle } from "./ThemeToggle";

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden>
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--c1)" />
          <stop offset="1" stopColor="var(--c2)" />
        </linearGradient>
      </defs>
      <path d="M16 3 28 9.5v13L16 29 4 22.5v-13z" fill="none" stroke="url(#lg)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M4 9.5 16 16l12-6.5M16 16v13" fill="none" stroke="url(#lg)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function Header() {
  return (
    <header className="topbar">
      <div className="topbar-in glass">
        <Link href="/" className="brand">
          <Logo />
          <span>{SITE.name}</span>
        </Link>
        <nav className="topnav" aria-label="Main">
          <Link href="/docs/overview/">Docs</Link>
          <Link href="/docs/cli/">CLI</Link>
          <a href={SITE.repo} target="_blank" rel="noreferrer">
            GitHub
          </a>
          <a href={SITE.release} className="ver" target="_blank" rel="noreferrer">
            v{SITE.version}
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <span>
          <b>{SITE.name}</b> v{SITE.version}
        </span>
        <span>
          Docs built from release{" "}
          <a href={SITE.release} target="_blank" rel="noreferrer">
            v{SITE.version}
          </a>{" "}
          of{" "}
          <a href={SITE.repo} target="_blank" rel="noreferrer">
            ocr-farsi
          </a>
        </span>
      </div>
    </footer>
  );
}
