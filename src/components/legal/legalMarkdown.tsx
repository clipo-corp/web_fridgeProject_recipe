import type { ReactNode } from "react";

/**
 * A tiny Markdown subset for the policy pages, rendered as React elements (no innerHTML):
 * `#`/`##`/`###` headings, paragraphs, `-` and `1.` lists, pipe tables, `**bold**`,
 * `[text](href)` links (only `/…`, `#…`, `https://…`, `mailto:…`), and ［…］ blanks, which
 * are shown as visible "to be confirmed" marks.
 */
export type LegalBlock =
  | { readonly type: "heading"; readonly level: 1 | 2 | 3; readonly text: string; readonly id: string }
  | { readonly type: "paragraph"; readonly text: string }
  | { readonly type: "list"; readonly ordered: boolean; readonly items: readonly string[] }
  | { readonly type: "table"; readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] };

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function parseLegalMarkdown(source: string): LegalBlock[] {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: LegalBlock[] = [];
  let index = 0;
  let headingCount = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    const trimmed = line.trim();
    if (trimmed.length === 0) {
      index += 1;
      continue;
    }

    const heading = /^(#{1,3})\s+(.*)$/.exec(trimmed);
    if (heading) {
      const explicitId = /\{#([a-z0-9-]+)\}\s*$/.exec(heading[2] ?? "");
      const text = (heading[2] ?? "").replace(/\s*\{#[a-z0-9-]+\}\s*$/, "");
      headingCount += 1;
      blocks.push({
        type: "heading",
        level: (heading[1]?.length ?? 2) as 1 | 2 | 3,
        text,
        id: explicitId?.[1] ?? `s-${headingCount}`,
      });
      index += 1;
      continue;
    }

    if (trimmed.startsWith("|")) {
      const tableLines: string[] = [];
      while (index < lines.length && (lines[index] ?? "").trim().startsWith("|")) {
        tableLines.push((lines[index] ?? "").trim());
        index += 1;
      }
      const [head, , ...rows] = tableLines;
      blocks.push({ type: "table", head: splitRow(head ?? ""), rows: rows.map(splitRow) });
      continue;
    }

    const bullet = /^[-*]\s+/;
    const numbered = /^\d+\.\s+/;
    if (bullet.test(trimmed) || numbered.test(trimmed)) {
      const ordered = numbered.test(trimmed);
      const marker = ordered ? numbered : bullet;
      const items: string[] = [];
      while (index < lines.length && marker.test((lines[index] ?? "").trim())) {
        items.push((lines[index] ?? "").trim().replace(marker, ""));
        index += 1;
        // Indented continuation lines belong to the previous item.
        while (index < lines.length && /^\s{2,}\S/.test(lines[index] ?? "") && !marker.test((lines[index] ?? "").trim())) {
          items[items.length - 1] += ` ${(lines[index] ?? "").trim()}`;
          index += 1;
        }
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length) {
      const next = (lines[index] ?? "").trim();
      if (next.length === 0 || /^#{1,3}\s/.test(next) || next.startsWith("|") || bullet.test(next) || numbered.test(next)) {
        break;
      }
      paragraph.push(next);
      index += 1;
    }
    blocks.push({ type: "paragraph", text: paragraph.join(" ") });
  }

  return blocks;
}

const safeHref = /^(\/|#|https:\/\/|mailto:)/;
const inlinePattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(［[^］]*］)/g;

export function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(inlinePattern)) {
    const at = match.index ?? 0;
    if (at > last) {
      nodes.push(text.slice(last, at));
    }
    if (match[1] !== undefined) {
      nodes.push(<strong key={key++}>{renderInline(match[1])}</strong>);
    } else if (match[2] !== undefined && match[3] !== undefined) {
      nodes.push(
        safeHref.test(match[3]) ? (
          <a key={key++} className="lp-link" href={match[3]} rel={match[3].startsWith("https://") ? "noreferrer" : undefined}>
            {match[2]}
          </a>
        ) : (
          match[2]
        ),
      );
    } else if (match[4] !== undefined) {
      nodes.push(
        <span key={key++} className="lp-tbc">
          {match[4]}
        </span>,
      );
    }
    last = at + match[0].length;
  }
  if (last < text.length) {
    nodes.push(text.slice(last));
  }
  return nodes;
}

export function LegalBlocks({ blocks }: { readonly blocks: readonly LegalBlock[] }): JSX.Element {
  return (
    <>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading":
            return block.level === 1 ? null : block.level === 2 ? (
              <h2 key={index} id={block.id} className="lp-legal__h2">
                {renderInline(block.text)}
              </h2>
            ) : (
              <h3 key={index} id={block.id} className="lp-legal__h3">
                {renderInline(block.text)}
              </h3>
            );
          case "paragraph":
            return <p key={index}>{renderInline(block.text)}</p>;
          case "list": {
            const items = block.items.map((item, itemIndex) => <li key={itemIndex}>{renderInline(item)}</li>);
            return block.ordered ? <ol key={index}>{items}</ol> : <ul key={index}>{items}</ul>;
          }
          case "table":
            return (
              <div key={index} className="lp-legal__table" tabIndex={0}>
                <table>
                  <thead>
                    <tr>
                      {block.head.map((cell, cellIndex) => (
                        <th key={cellIndex} scope="col">
                          {renderInline(cell)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {row.map((cell, cellIndex) => (
                          <td key={cellIndex}>{renderInline(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
