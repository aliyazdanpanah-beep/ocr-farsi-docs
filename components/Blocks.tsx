import type { Block } from "@/lib/content";
import { CodeBlock } from "./CodeBlock";
import { Inline } from "./Inline";
import { Pipeline } from "./Pipeline";

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case "p":
            return (
              <p key={i}>
                <Inline text={b.text} />
              </p>
            );
          case "h3":
            return <h3 key={i}>{b.text}</h3>;
          case "code":
            return <CodeBlock key={i} code={b.code} lang={b.lang} title={b.title} />;
          case "list":
            return (
              <ul key={i} className="plain">
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Inline text={it} />
                  </li>
                ))}
              </ul>
            );
          case "steps":
            return (
              <ol key={i} className="steps">
                {b.items.map((s, j) => (
                  <li key={j}>
                    <div className="step-title">{s.title}</div>
                    {s.text && (
                      <p>
                        <Inline text={s.text} />
                      </p>
                    )}
                    {s.code && <CodeBlock code={s.code} />}
                  </li>
                ))}
              </ol>
            );
          case "table":
            return (
              <div className="table-wrap" key={i}>
                <table>
                  <thead>
                    <tr>
                      {b.head.map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j}>
                        {r.map((c, k) => (
                          <td key={k} className={b.monoCols?.includes(k) ? "mono-cell" : undefined}>
                            <Inline text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "note":
            return (
              <aside key={i} className={`note ${b.kind}`}>
                <Inline text={b.text} />
              </aside>
            );
          case "pipeline":
            return <Pipeline key={i} />;
        }
      })}
    </>
  );
}
