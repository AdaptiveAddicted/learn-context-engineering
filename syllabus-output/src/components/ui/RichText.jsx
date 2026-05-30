import { Fragment } from 'react';

// Lightweight inline markdown: **bold**, *italic*, and `code`. Lesson bodies
// use these sparingly. We deliberately avoid a full markdown parser to keep the
// bundle small and the output predictable. Input is plain text from our own
// trusted JSON, but we still never use dangerouslySetInnerHTML here.

const TOKEN = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;

function renderParts(text, keyPrefix) {
  const parts = text.split(TOKEN).filter(Boolean);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-body">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={key}
          className="rounded px-1 py-0.5 font-mono text-[0.85em]"
          style={{ background: 'rgba(99,102,241,0.14)', color: 'var(--accent)' }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={key} className="italic text-body">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

/** Render a string with inline markdown. Splits on blank lines into paragraphs. */
export default function RichText({ text, className, as: Tag = 'p' }) {
  if (!text) return null;
  const paragraphs = String(text).split(/\n{2,}/);
  return (
    <>
      {paragraphs.map((para, i) => (
        <Tag key={i} className={className}>
          {renderParts(para, `p${i}`)}
        </Tag>
      ))}
    </>
  );
}
