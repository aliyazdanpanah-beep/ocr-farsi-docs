"use client";

import { useEffect, useState } from "react";

const LINES = [
  "pip install ocr-farsi",
  "parsextract init",
  "cp scans/* data/",
  "parsextract process",
  "parsextract report",
];

export function Terminal() {
  const [shown, setShown] = useState<string[]>([]);
  const [typing, setTyping] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(LINES);
      setDone(true);
      return;
    }
    let cancelled = false;
    let line = 0;
    let ch = 0;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (cancelled) return;
      if (line >= LINES.length) {
        setTyping("");
        setDone(true);
        return;
      }
      const target = LINES[line];
      if (ch < target.length) {
        ch += 1;
        setTyping(target.slice(0, ch));
        timer = setTimeout(tick, 38 + Math.random() * 40);
      } else {
        setShown((s) => [...s, target]);
        setTyping("");
        line += 1;
        ch = 0;
        timer = setTimeout(tick, 380);
      }
    };
    timer = setTimeout(tick, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="term" dir="ltr" role="img" aria-label="Example commands to install and run parsextract">
      <div className="term-bar">
        <i />
        <i />
        <i />
        <span>~/project</span>
      </div>
      <div className="term-body">
        {shown.map((l, i) => (
          <div key={i}>
            <span className="prompt">$</span> {l}
          </div>
        ))}
        {!done && (
          <div>
            <span className="prompt">$</span> {typing}
            <span className="caret" />
          </div>
        )}
        {done && (
          <div>
            <span className="prompt">$</span>
            <span className="caret still" />
          </div>
        )}
      </div>
    </div>
  );
}
