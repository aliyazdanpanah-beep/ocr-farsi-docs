import Link from "next/link";
import { Cubes } from "@/components/Cubes";
import { Pipeline } from "@/components/Pipeline";
import { Terminal } from "@/components/Terminal";
import { SITE } from "@/lib/site";

const COMMANDS: { cmd: string; text: string; href: string }[] = [
  { cmd: "parsextract init", text: "Create folders and a sample config", href: "/docs/init/" },
  { cmd: "parsextract process", text: "Extract every file in data/", href: "/docs/process/" },
  { cmd: "parsextract report", text: "Summary of the last run", href: "/docs/report/" },
  { cmd: "parsextract doctor", text: "Test your AI endpoints", href: "/docs/doctor/" },
  { cmd: "parsextract bina", text: "Set up the optional Bina OCR engine", href: "/docs/bina/" },
  { cmd: "parsextract ai setup", text: "Add an AI endpoint to .env", href: "/docs/ai-setup/" },
];

const FORMATS = ["PDF", "DOCX", "XLSX", "PPTX", "TXT", "MD", "CSV", "PNG", "JPG", "TIFF", "WebP", "BMP"];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-in">
          <div className="hero-copy">
            <a className="pill glass" href={SITE.release} target="_blank" rel="noreferrer">
              <b>v{SITE.version}</b>
              <span>PyPI package is now ocr-farsi</span>
            </a>
            <h1>{SITE.tagline}</h1>
            <p className="hero-lead">
              ParsExtract pulls the text out of Persian documents and writes one structured JSON per file: the first ingestion layer of a RAG pipeline. It reads the file itself first, falls back to OCR, and only calls an AI model when you say so.
            </p>
            <div className="cta">
              <Link href="/docs/quick-start/" className="btn primary">
                Quick start
              </Link>
              <Link href="/docs/cli/" className="btn glass">
                CLI reference
              </Link>
            </div>
          </div>
          <div className="hero-art">
            <Cubes />
            <Terminal />
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Every file goes through a chain</h2>
          <p className="band-lead">
            After each stage an independent validator accepts or rejects the output. A rejected stage hands the file to the next one, and a failure in one document never stops the run.
          </p>
          <Pipeline />
          <ul className="chips" aria-label="Supported formats">
            {FORMATS.map((f) => (
              <li key={f} className="glass">
                {f}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2>One command, a few subcommands</h2>
            <p className="band-lead">The CLI only parses arguments and calls the core, so what you read in the docs is everything it does.</p>
            <Link href="/docs/cli/" className="textlink">
              Full reference and exit codes
            </Link>
          </div>
          <ul className="cmdlist glass">
            {COMMANDS.map((c) => (
              <li key={c.cmd}>
                <Link href={c.href}>
                  <code>{c.cmd}</code>
                  <span>{c.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="privacy glass">
            <h2>Nothing leaves your machine unless you say so</h2>
            <p>
              The AI fallback is off by default. With <code className="ic">--ai</code>, only pages that local extraction could not read go to the endpoints you wrote in <code className="ic">.env</code>. Every send is logged without content, and keys are redacted from logs.
            </p>
            <Link href="/docs/ai-endpoints/" className="textlink">
              Configure endpoints
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
