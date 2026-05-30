import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { highlight, resolveLanguage } from '../../lib/prism.js';

/**
 * Glass-framed code block: macOS dot bar, language badge, copy button, and
 * Prism syntax highlighting. Optional `annotations` ([{ line, note }]) render
 * below the code as numbered footnotes.
 */
export default function CodeBlock({ code = '', language = 'text', filename, annotations }) {
  const [copied, setCopied] = useState(false);
  const lang = resolveLanguage(language);
  const html = highlight(code, language);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <figure
      className="group overflow-hidden rounded-xl border transition-shadow hover:shadow-glow"
      style={{ borderColor: 'var(--glass-border)' }}
    >
      <div
        className="flex items-center justify-between border-b px-4 py-2"
        style={{ background: 'var(--glass-bg)', borderColor: 'var(--glass-border)' }}
      >
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-red-400/70" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-yellow-400/70" aria-hidden="true" />
          <span className="h-3 w-3 rounded-full bg-green-400/70" aria-hidden="true" />
          {filename && (
            <span className="ml-2 font-mono text-xs text-body-muted">{filename}</span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span
            className="font-mono text-[11px] uppercase tracking-wide"
            style={{ color: 'var(--accent)' }}
          >
            {language}
          </span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-body-muted transition-colors hover:bg-white/5 hover:text-body"
            aria-label={copied ? 'Code copied' : 'Copy code to clipboard'}
          >
            {copied ? (
              <>
                <Check size={13} style={{ color: 'var(--success)' }} /> Copied
              </>
            ) : (
              <>
                <Copy size={13} /> Copy
              </>
            )}
          </button>
        </div>
      </div>

      <pre className={`language-${lang}`} tabIndex={0} aria-label={`Code sample in ${language}`}>
        <code
          className={`language-${lang}`}
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </pre>

      {Array.isArray(annotations) && annotations.length > 0 && (
        <figcaption
          className="space-y-1.5 border-t px-4 py-3 text-xs text-body-secondary"
          style={{ background: 'var(--code-bg)', borderColor: 'var(--glass-border)' }}
        >
          {annotations.map((a, i) => (
            <p key={i} className="flex gap-2">
              <span
                className="mt-0.5 inline-flex h-4 shrink-0 items-center rounded px-1 font-mono text-[10px]"
                style={{ background: 'rgba(99,102,241,0.18)', color: 'var(--primary-hover)' }}
              >
                L{a.line}
              </span>
              <span>{a.note}</span>
            </p>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
