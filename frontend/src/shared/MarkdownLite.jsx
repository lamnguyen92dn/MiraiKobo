import { Fragment } from "react";

/**
 * Lightweight, 100% XSS-safe Markdown renderer (pure React elements, zero dangerouslySetInnerHTML).
 * Renders headings, paragraphs, bullet/numbered lists, fenced code blocks, bold, italic, and inline code.
 */
function renderInline(text) {
  const parts = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g;
  let last = 0;
  let m;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) {
      parts.push(<Fragment key={key++}>{text.slice(last, m.index)}</Fragment>);
    }
    const tok = m[0];
    if (tok.startsWith("**") && tok.endsWith("**")) {
      parts.push(
        <strong key={key++} className="font-semibold text-strong">
          {tok.slice(2, -2)}
        </strong>,
      );
    } else if (tok.startsWith("`") && tok.endsWith("`")) {
      parts.push(
        <code
          key={key++}
          className="rounded bg-black/[0.06] px-1 py-0.5 font-mono text-[12px] text-strong"
        >
          {tok.slice(1, -1)}
        </code>,
      );
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      parts.push(<em key={key++}>{tok.slice(1, -1)}</em>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) {
    parts.push(<Fragment key={key++}>{text.slice(last)}</Fragment>);
  }
  return parts;
}

export default function MarkdownLite({ text }) {
  const raw = String(text || "");
  if (!raw.trim()) return null;

  const blocks = [];
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  let i = 0;
  let k = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code block
    if (trimmed.startsWith("```")) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre
          key={k++}
          className="my-1.5 overflow-x-auto rounded-lg bg-[#0f172a] px-3 py-2 font-mono text-xs text-slate-100 leading-5"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (hMatch) {
      blocks.push(
        <div key={k++} className="mt-2 mb-1 text-[13.5px] font-semibold text-strong leading-5">
          {renderInline(hMatch[2])}
        </div>,
      );
      i += 1;
      continue;
    }

    // Blockquote (> ...)
    if (trimmed.startsWith(">")) {
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={k++}
          className="my-1.5 border-l-2 border-primary/40 bg-white/70 rounded-r-md pl-3 pr-2 py-1.5 text-[13px] text-subtle leading-5"
        >
          {qLines.map((ql, idx) => (
            <div key={idx}>{renderInline(ql)}</div>
          ))}
        </blockquote>,
      );
      continue;
    }

    // Markdown table (| a | b |)
    if (trimmed.startsWith("|") && trimmed.endsWith("|") && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
      const parseRow = (r) => r.trim().slice(1, -1).split("|").map((c) => c.trim());
      const headers = parseRow(trimmed);
      i += 2; // skip header & separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={k++} className="my-1.5 overflow-x-auto rounded-md border border-line bg-white">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-subtle-bg border-b border-line">
                {headers.map((h, hi) => (
                  <th key={hi} className="px-2 py-1.5 text-left font-semibold text-strong">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri} className="border-b border-line last:border-b-0">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-2 py-1.5 text-fg">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Unordered list
    if (/^[-*•]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={k++} className="my-1 pl-4 list-disc flex flex-col gap-1">
          {items.map((it, idx) => (
            <li key={idx} className="leading-5">
              {renderInline(it)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={k++} className="my-1 pl-4 list-decimal flex flex-col gap-1">
          {items.map((it, idx) => (
            <li key={idx} className="leading-5">
              {renderInline(it)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Paragraph (coalesce consecutive plain lines)
    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].trim().startsWith(">") &&
      !(lines[i].trim().startsWith("|") && lines[i].trim().endsWith("|")) &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !/^[-*•]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      para.push(lines[i].trim());
      i += 1;
    }
    blocks.push(
      <p key={k++} className="my-1 leading-5">
        {renderInline(para.join(" "))}
      </p>,
    );
  }

  return <div className="flex flex-col gap-0.5 text-sm break-words">{blocks}</div>;
}
