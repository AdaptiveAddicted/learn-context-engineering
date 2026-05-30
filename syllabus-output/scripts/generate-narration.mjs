// ============================================================================
// generate-narration.mjs
//
// Produces real MP3 narration for every lesson using Edge TTS (free Microsoft
// neural voices, no API key). Reuses the SAME conversion logic the app uses
// at runtime (src/lib/narration.js), so spoken scripts stay consistent.
//
// What it does:
//   1. Reads syllabus.json + every lessons/*.json
//   2. Writes a plain-text script per lesson to scripts/audio-scripts/
//   3. Runs edge-tts -> public/audio/<id>.mp3 (+ .vtt subtitles)
//   4. Reads real timing from each .vtt to build accurate section timestamps
//   5. Writes src/data/audio/manifest.json with provider "edge-tts"
//
// Prerequisites:
//   - Python 3 with edge-tts on PATH:  pip install edge-tts
//   - Run from the syllabus-output/ folder:  npm run narration
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { buildNarration } from '../src/lib/narration.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LESSON_DIR = path.join(ROOT, 'src', 'data', 'lessons');
const SCRIPT_DIR = path.join(ROOT, 'scripts', 'audio-scripts');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'audio', 'manifest.json');

const VOICE = process.env.NARRATION_VOICE || 'en-US-AriaNeural';
const RATE = process.env.NARRATION_RATE || '+0%';

function readJSON(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

const TTS_CMD = process.env.NARRATION_TTS_CMD || 'python';
const TTS_PREFIX = process.env.NARRATION_TTS_CMD ? [] : ['-m', 'edge_tts'];

function edgeTtsAvailable() {
  const probe = spawnSync(TTS_CMD, [...TTS_PREFIX, '--list-voices'], { encoding: 'utf8' });
  return !probe.error && probe.status === 0;
}

// Parse a WebVTT file and return its total duration in seconds (last cue end).
function vttDuration(vttPath) {
  if (!fs.existsSync(vttPath)) return null;
  const text = fs.readFileSync(vttPath, 'utf8');
  const stamps = [...text.matchAll(/(\d\d):(\d\d):(\d\d)[.,](\d\d\d)/g)];
  if (!stamps.length) return null;
  const last = stamps[stamps.length - 1];
  const [, hh, mm, ss, ms] = last;
  return Number(hh) * 3600 + Number(mm) * 60 + Number(ss) + Number(ms) / 1000;
}

function main() {
  const syllabus = readJSON(path.join(ROOT, 'src', 'data', 'syllabus.json'));

  // Flatten lesson order from the syllabus (authoritative order).
  const lessonRefs = [];
  for (const mod of syllabus.modules) {
    for (const lesson of mod.lessons) lessonRefs.push(lesson.id);
  }

  ensureDir(SCRIPT_DIR);
  ensureDir(AUDIO_DIR);
  ensureDir(path.dirname(MANIFEST_PATH));

  const hasEdge = edgeTtsAvailable();
  if (!hasEdge) {
    console.warn(
      '\n[warn] edge-tts not found on PATH. Install it with:  pip install edge-tts' +
        '\n[warn] Will still write spoken scripts; skipping MP3 generation.\n'
    );
  }

  const lessons = [];
  let totalDuration = 0;

  for (const lessonId of lessonRefs) {
    const lessonPath = path.join(LESSON_DIR, `${lessonId}.json`);
    if (!fs.existsSync(lessonPath)) {
      console.warn(`[skip] missing lesson file: ${lessonId}`);
      continue;
    }
    const content = readJSON(lessonPath);
    const meta = (syllabus.modules
      .flatMap((m) => m.lessons)
      .find((l) => l.id === lessonId)) || {};
    const narration = buildNarration(content, meta);

    // 1) Write the spoken script.
    const scriptPath = path.join(SCRIPT_DIR, `${lessonId}.txt`);
    fs.writeFileSync(scriptPath, narration.script, 'utf8');

    const mp3Rel = `/audio/${lessonId}.mp3`;
    const mp3Abs = path.join(AUDIO_DIR, `${lessonId}.mp3`);
    const vttAbs = path.join(AUDIO_DIR, `${lessonId}.vtt`);

    let duration = narration.duration;
    let sections = narration.sections;

    if (hasEdge) {
      console.log(`[tts] ${lessonId} (${VOICE}) ...`);
      const res = spawnSync(
        TTS_CMD,
        [
          ...TTS_PREFIX,
          '--voice', VOICE,
          '--rate', RATE,
          '--file', scriptPath,
          '--write-media', mp3Abs,
          '--write-subtitles', vttAbs,
        ],
        { encoding: 'utf8' }
      );
      if (res.status !== 0) {
        console.warn(`[warn] edge-tts failed for ${lessonId}: ${res.stderr || res.error}`);
      } else {
        const real = vttDuration(vttAbs);
        if (real && narration.duration > 0) {
          // Scale estimated section starts to the real audio length.
          const factor = real / narration.duration;
          sections = narration.sections.map((s) => ({
            ...s,
            start: Math.round(s.start * factor * 10) / 10,
          }));
          duration = Math.round(real);
        }
      }
    }

    totalDuration += duration;
    lessons.push({
      lessonId,
      title: narration.title,
      audioFile: hasEdge ? mp3Rel : null,
      subtitleFile: hasEdge ? `/audio/${lessonId}.vtt` : null,
      duration,
      sections,
    });
  }

  const manifest = {
    provider: hasEdge ? 'edge-tts' : 'webspeech',
    voice: hasEdge ? VOICE : null,
    generatedAt: new Date().toISOString(),
    totalLessons: lessons.length,
    totalDuration,
    lessons: hasEdge ? lessons : [],
  };
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  const mins = Math.round(totalDuration / 60);
  console.log(`\nDone. provider=${manifest.provider} lessons=${lessons.length} ~${mins} min`);
  console.log(`Scripts: ${path.relative(ROOT, SCRIPT_DIR)}`);
  if (hasEdge) console.log(`Audio:   ${path.relative(ROOT, AUDIO_DIR)}`);
  console.log(`Manifest: ${path.relative(ROOT, MANIFEST_PATH)}`);
}

main();
