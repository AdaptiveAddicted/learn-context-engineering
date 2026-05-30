// ============================================================================
// Prism setup. Import the core + the languages used across lesson code blocks,
// then expose a safe highlight() that falls back to escaped plain text when a
// grammar is missing (so an unknown language never throws at render time).
// ============================================================================

import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-markup'; // html/xml

// Normalize a few aliases to the grammar keys Prism registers.
const ALIASES = {
  py: 'python',
  js: 'javascript',
  jsx: 'javascript',
  ts: 'javascript',
  shell: 'bash',
  sh: 'bash',
  text: 'plain',
  txt: 'plain',
  xml: 'markup',
  html: 'markup',
};

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function resolveLanguage(language) {
  const lang = (language || 'plain').toLowerCase();
  return ALIASES[lang] || lang;
}

export function highlight(code, language) {
  const lang = resolveLanguage(language);
  const grammar = Prism.languages[lang];
  if (!grammar) return escapeHtml(code);
  try {
    return Prism.highlight(code, grammar, lang);
  } catch {
    return escapeHtml(code);
  }
}

export default Prism;
