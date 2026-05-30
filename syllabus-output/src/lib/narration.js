// ============================================================================
// Narration converter. Turns structured lesson JSON into a clean, speakable
// script + section timeline. Pure and dependency-free so it can run in the
// browser (Web Speech fallback) AND in Node (the edge-tts generator script).
//
// The same logic produces:
//   - the spoken script (markdown stripped, abbreviations expanded)
//   - a section timeline ({ start, title, type }) for the audio player markers
//   - an estimated duration (when no real MP3 timing is available)
// ============================================================================

// Average narration pace, words per second (~162 wpm — Aria-ish neural pacing).
export const ESTIMATED_WPS = 2.7;

// Acronyms expanded to a full phrase on FIRST use per lesson (then left as-is),
// so a listener hears the meaning once without it becoming tedious.
const PHRASE_ACRONYMS = {
  RAG: 'retrieval augmented generation',
  LLM: 'large language model',
  LLMs: 'large language models',
  SLM: 'small language model',
  SLMs: 'small language models',
  MCP: 'Model Context Protocol',
  OSS: 'open source software',
  KV: 'key value',
  CoT: 'chain of thought',
  RLHF: 'reinforcement learning from human feedback',
};

// Acronyms read aloud letter-by-letter every time (spaced so TTS spells them).
const SPELLED_ACRONYMS = {
  API: 'A P I',
  APIs: 'A P Is',
  URL: 'U R L',
  HTML: 'H T M L',
  CSS: 'C S S',
  GPU: 'G P U',
  CPU: 'C P U',
  SDK: 'S D K',
  UI: 'U I',
  UX: 'U X',
  CLI: 'command line interface',
  YAML: 'yamel',
};

// Plain inline replacements.
const INLINE_REPLACEMENTS = [
  [/\be\.g\.,?/gi, 'for example,'],
  [/\bi\.e\.,?/gi, 'that is,'],
  [/\betc\.\b/gi, 'et cetera'],
  [/\bvs\.?\b/gi, 'versus'],
  [/\bapprox\.\b/gi, 'approximately'],
];

// Callout style -> spoken prefix.
const CALLOUT_PREFIX = {
  'interview-tip': 'Interview tip.',
  'pro-tip': 'Pro tip.',
  'common-mistake': 'Watch out for this common mistake.',
  'deep-dive': 'Going deeper.',
  warning: 'Important warning.',
  note: 'Note.',
  tip: 'Tip.',
  info: 'Note.',
};

/** Strip markdown / HTML / emoji down to plain spoken words. */
export function stripMarkdown(input) {
  if (!input) return '';
  let s = String(input);

  // Fenced code blocks -> drop entirely (we describe code separately).
  s = s.replace(/```[\s\S]*?```/g, ' ');
  // Images ![alt](url) -> alt text.
  s = s.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
  // Links [text](url) -> text.
  s = s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  // Bold / italic markers.
  s = s.replace(/\*\*([^*]+)\*\*/g, '$1');
  s = s.replace(/\*([^*]+)\*/g, '$1');
  s = s.replace(/__([^_]+)__/g, '$1');
  s = s.replace(/(^|[\s(])_([^_]+)_/g, '$1$2');
  // Inline code.
  s = s.replace(/`([^`]+)`/g, '$1');
  // Heading markers / blockquote markers at line start.
  s = s.replace(/^[#>\s]*#+\s*/gm, '');
  s = s.replace(/^\s*>\s?/gm, '');
  // List markers.
  s = s.replace(/^\s*[-*+]\s+/gm, '');
  s = s.replace(/^\s*\d+\.\s+/gm, '');
  // HTML tags.
  s = s.replace(/<[^>]+>/g, ' ');
  // Emoji & misc pictographs.
  s = s.replace(
    /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\uFE0F]/gu,
    ''
  );
  // Collapse whitespace.
  s = s.replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, ' ').trim();
  return s;
}

/** Expand abbreviations; phrase acronyms expand on first use within `seen`. */
export function expandAbbreviations(input, seen) {
  let s = input;
  for (const [pattern, replacement] of INLINE_REPLACEMENTS) {
    s = s.replace(pattern, replacement);
  }

  // Spelled acronyms — every occurrence. Longest keys first to avoid partials.
  for (const key of Object.keys(SPELLED_ACRONYMS).sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`\\b${key}\\b`, 'g');
    s = s.replace(re, SPELLED_ACRONYMS[key]);
  }

  // Phrase acronyms — expand the first occurrence per lesson, keep the rest.
  for (const key of Object.keys(PHRASE_ACRONYMS).sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`\\b${key}\\b`, 'g');
    s = s.replace(re, (match) => {
      if (seen.has(key)) return match;
      seen.add(key);
      return `${PHRASE_ACRONYMS[key]} (${match})`;
    });
  }
  return s;
}

function clean(text, seen) {
  return expandAbbreviations(stripMarkdown(text), seen);
}

function countWords(text) {
  const t = (text || '').trim();
  return t ? t.split(/\s+/).length : 0;
}

/**
 * Convert one lesson's content into narration segments.
 * Returns [{ type, title, text }] — one entry per lesson section.
 */
export function lessonToSegments(lessonContent) {
  const sections = lessonContent?.content?.sections ?? [];
  const seen = new Set();
  const segments = [];

  for (const section of sections) {
    const parts = [];
    let title = null;

    switch (section.type) {
      case 'intro': {
        title = 'Introduction';
        if (section.body) parts.push(clean(section.body, seen));
        break;
      }
      case 'concept': {
        title = section.heading || 'Concept';
        if (section.heading) parts.push(`${clean(section.heading, seen)}.`);
        if (section.body) parts.push(clean(section.body, seen));
        if (section.keyPoint) parts.push(`Key point. ${clean(section.keyPoint, seen)}`);
        if (section.diagram?.description) {
          parts.push(
            `There is a diagram here illustrating ${describeDiagram(section.diagram, seen)}.`
          );
        }
        break;
      }
      case 'code-example':
      case 'code': {
        title = section.heading || 'Code example';
        parts.push(
          `Here is a code example${section.heading ? `: ${clean(section.heading, seen)}` : ''}.`
        );
        const notes = section.annotations || section.notes || [];
        for (const note of notes) {
          const text = typeof note === 'string' ? note : note?.note || note?.text;
          if (text) parts.push(clean(text, seen));
        }
        if (!notes.length && section.explanation) parts.push(clean(section.explanation, seen));
        break;
      }
      case 'callout': {
        const prefix = CALLOUT_PREFIX[section.style] || 'Note.';
        title = prefix.replace(/\.$/, '');
        parts.push(prefix);
        if (section.body) parts.push(clean(section.body, seen));
        break;
      }
      case 'diagram': {
        title = 'Diagram';
        parts.push(`There is a visual here showing ${describeDiagram(section, seen)}.`);
        break;
      }
      case 'summary': {
        title = 'Key takeaways';
        const items = section.keyTakeaways || section.takeaways || section.points || [];
        if (items.length) {
          parts.push('Let us recap the key takeaways.');
          items.forEach((item, i) => parts.push(`${i + 1}. ${clean(item, seen)}`));
        }
        break;
      }
      default: {
        if (section.heading) {
          title = section.heading;
          parts.push(`${clean(section.heading, seen)}.`);
        }
        if (section.body) parts.push(clean(section.body, seen));
        break;
      }
    }

    const text = parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    if (text) segments.push({ type: section.type, title, text });
  }

  return segments;
}

function describeDiagram(diagram, seen) {
  const desc = diagram?.description || '';
  // Mermaid source is unreadable aloud — fall back to a generic phrase.
  if (/graph|flowchart|sequenceDiagram|-->|subgraph/i.test(desc)) {
    return 'how these components relate';
  }
  return clean(desc, seen) || 'the relationships between these concepts';
}

/**
 * Build a complete narration package for a lesson.
 * @returns {{ title, script, sections, duration, segments }}
 *   - script: full spoken text, sections separated by a pause marker
 *   - sections: [{ start, title, type }] timeline (estimated seconds)
 *   - duration: estimated total seconds
 */
export function buildNarration(lessonContent, meta) {
  const title = lessonContent?.title || meta?.title || 'Lesson';
  const segments = lessonToSegments(lessonContent);

  const sections = [];
  let cumulativeWords = 0;
  for (const seg of segments) {
    sections.push({
      start: Math.round((cumulativeWords / ESTIMATED_WPS) * 10) / 10,
      title: seg.title,
      type: seg.type,
    });
    cumulativeWords += countWords(seg.text);
  }

  const duration = Math.max(1, Math.round(cumulativeWords / ESTIMATED_WPS));
  // Sections are separated by an ellipsis the TTS reads as a natural pause.
  const script = segments.map((s) => s.text).join(' ... ');

  return { title, script, sections, duration, segments };
}

/** Split a script into short utterance chunks (Web Speech reliability). */
export function chunkScript(script, maxLen = 220) {
  const sentences = String(script)
    .replace(/\s*\.\.\.\s*/g, '. ')
    .match(/[^.!?]+[.!?]*\s*/g) || [script];
  const chunks = [];
  let buf = '';
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    if ((buf + ' ' + sentence).trim().length > maxLen && buf) {
      chunks.push(buf.trim());
      buf = sentence;
    } else {
      buf = (buf ? buf + ' ' : '') + sentence;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks;
}
