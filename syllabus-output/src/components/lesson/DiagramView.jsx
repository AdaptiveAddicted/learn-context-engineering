import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';

// Lazy-load Mermaid (and its heavy internal deps: cytoscape, katex, dagre…)
// only when a diagram actually needs to render. Keeping it out of the static
// import graph removes ~1MB+ from the initial JS bundle. The import promise is
// cached at module scope so the library is fetched at most once.
let mermaidPromise = null;
function loadMermaid() {
  if (!mermaidPromise) {
    mermaidPromise = import('mermaid').then(({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        theme: 'dark',
        securityLevel: 'strict',
        fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
        themeVariables: {
          background: '#0b1020',
          primaryColor: '#161d30',
          primaryTextColor: '#e6edf6',
          primaryBorderColor: '#2a3450',
          lineColor: '#64748b',
          fontSize: '14px',
        },
      });
      return mermaid;
    });
  }
  return mermaidPromise;
}

/**
 * Renders a Mermaid diagram. In the lesson data the mermaid source lives in
 * `diagram.description` (despite the name). Falls back to showing the source
 * as preformatted text if rendering fails.
 */
export default function DiagramView({ code = '', alt }) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = `mmd-${rawId}`;
  const [svg, setSvg] = useState('');
  const [error, setError] = useState(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;
    (async () => {
      try {
        const mermaid = await loadMermaid();
        const { svg: out } = await mermaid.render(id, code);
        if (!cancelled && mounted.current) {
          setSvg(out);
          setError(false);
        }
      } catch {
        if (!cancelled && mounted.current) setError(true);
      }
    })();
    return () => {
      cancelled = true;
      mounted.current = false;
    };
  }, [code, id]);

  if (error) {
    return (
      <div
        className="rounded-xl border p-4"
        style={{ borderColor: 'var(--border)', background: 'var(--code-bg)' }}
      >
        <p className="mb-2 flex items-center gap-2 text-xs text-body-muted">
          <AlertCircle size={14} /> Diagram source
        </p>
        <pre className="overflow-x-auto font-mono text-xs text-body-secondary">{code}</pre>
      </div>
    );
  }

  return (
    <div
      className="mermaid-diagram flex justify-center overflow-x-auto rounded-xl border p-4"
      style={{ borderColor: 'var(--glass-border)', background: 'var(--code-bg)' }}
      role="img"
      aria-label={alt || 'Diagram illustrating the lesson concept'}
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
