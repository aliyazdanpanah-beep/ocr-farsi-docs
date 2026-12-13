"use client";

import { useState } from "react";

const TOKEN = /(#.*$)|(^\[[^\]]+\])|("[^"]*")|(\s--?[a-zA-Z][\w-]*)|(\$\w+|<\w+>)/;

function highlight(line: string) {
  const out: React.ReactNode[] = [];
  let rest = line;
  let key = 0;
  while (rest.length) {
    const m = TOKEN.exec(rest);
    if (!m) {
      out.push(rest);
      break;
    }
    if (m.index > 0) out.push(rest.slice(0, m.index));
    const [full] = m;
    const cls = m[1] ? "tk-c" : m[2] ? "tk-s" : m[3] ? "tk-q" : m[4] ? "tk-f" : "tk-v";
    out.push(
      <span key={key++} className={cls}>
        {full}
      </span>,
    );
    rest = rest.slice(m.index + full.length);
  }
  return out;
}

export function CodeBlock({ code, lang, title }: { code: string; lang?: string; title?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <figure className="code">
      <figcaption className="code-bar">
        <span className="code-name" dir="ltr">
          {title ?? lang ?? "shell"}
        </span>
        <button type="button" className="copy" onClick={copy} aria-live="polite">
          {copied ? "Copied" : "Copy"}
        </button>
      </figcaption>
      <pre dir="ltr" tabIndex={0}>
        <code>
          {code.split("\n").map((line, i) => (
            <span className="ln" key={i}>
              {highlight(line)}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
