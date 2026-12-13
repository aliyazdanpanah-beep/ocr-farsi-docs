const STAGES = [
  { name: "Native extraction", sub: "PDF, Word, Excel, PowerPoint, plain text", tag: "Always" },
  { name: "Local OCR", sub: "Tesseract, or Bina if you opt in", tag: "Scans and images" },
  { name: "AI provider", sub: "Any OpenAI-compatible vision model", tag: "Only with --ai" },
];

function Link({ label }: { label: string }) {
  return (
    <div className="pipe-link" aria-hidden>
      <span>{label}</span>
    </div>
  );
}

export function Pipeline() {
  return (
    <div className="pipe" role="group" aria-label="Extraction chain: native extraction, local OCR, AI provider">
      <div className="pipe-end glass">
        <b>data/</b>
        <span>your files</span>
      </div>
      {STAGES.map((s, i) => (
        <div className="pipe-seg" key={s.name}>
          <Link label={i === 0 ? "" : "rejected"} />
          <div className={`stage glass s${i}`}>
            <strong>{s.name}</strong>
            <small>{s.sub}</small>
            <em>{s.tag}</em>
          </div>
        </div>
      ))}
      <Link label="validated" />
      <div className="pipe-end out glass">
        <b>output/*.json</b>
        <span>one per file</span>
      </div>
    </div>
  );
}
