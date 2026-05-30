// ============================================================================
// Data loader. Eagerly imports all syllabus / lesson / quiz JSON at build time
// via Vite's import.meta.glob, then exposes lookup helpers. The optional audio
// manifest is loaded if present (src/data/audio/manifest.json) and the app
// degrades gracefully when it is missing.
// ============================================================================

import syllabus from '../data/syllabus.json';
import { buildNarration } from './narration.js';

const lessonGlob = import.meta.glob('../data/lessons/*.json', { eager: true });
const quizGlob = import.meta.glob('../data/quizzes/*.json', { eager: true });
// Non-eager + optional: empty object when the manifest hasn't been generated.
const audioGlob = import.meta.glob('../data/audio/manifest.json', { eager: true });

function indexBy(glob, key) {
  const map = {};
  for (const path in glob) {
    const data = glob[path].default ?? glob[path];
    if (data && data[key]) map[data[key]] = data;
  }
  return map;
}

const lessonsById = indexBy(lessonGlob, 'lessonId');
const quizzesByModule = indexBy(quizGlob, 'moduleId');

// Audio manifest (optional). Shape (when present):
//   { provider, lessons: [{ lessonId, title, audioFile, duration, sections: [...] }] }
let audioManifest = null;
for (const path in audioGlob) {
  audioManifest = audioGlob[path].default ?? audioGlob[path];
  break;
}

// ---- Flatten the lesson order across all modules for prev/next navigation. --
const lessonOrder = [];
const lessonToModule = {};
for (const mod of syllabus.modules) {
  for (const lesson of mod.lessons) {
    lessonOrder.push(lesson.id);
    lessonToModule[lesson.id] = mod.id;
  }
}

export function getSyllabus() {
  return syllabus;
}

export function getAllModules() {
  return syllabus.modules;
}

export function getModule(moduleId) {
  return syllabus.modules.find((m) => m.id === moduleId) ?? null;
}

export function getModuleIndex(moduleId) {
  return syllabus.modules.findIndex((m) => m.id === moduleId);
}

/** Lesson summary (from syllabus.json) — has objectives, type, duration. */
export function getLessonMeta(lessonId) {
  const moduleId = lessonToModule[lessonId];
  if (!moduleId) return null;
  const mod = getModule(moduleId);
  return mod?.lessons.find((l) => l.id === lessonId) ?? null;
}

/** Full lesson content (from lessons/*.json) — has the section bodies. */
export function getLessonContent(lessonId) {
  return lessonsById[lessonId] ?? null;
}

export function getModuleOfLesson(lessonId) {
  return lessonToModule[lessonId] ?? null;
}

export function getQuiz(moduleId) {
  return quizzesByModule[moduleId] ?? null;
}

export function getAllLessonIds() {
  return [...lessonOrder];
}

export function getTotalLessons() {
  return lessonOrder.length;
}

export function getAdjacentLessons(lessonId) {
  const i = lessonOrder.indexOf(lessonId);
  return {
    prev: i > 0 ? lessonOrder[i - 1] : null,
    next: i >= 0 && i < lessonOrder.length - 1 ? lessonOrder[i + 1] : null,
  };
}

export function getAudioManifest() {
  return audioManifest;
}

// Whether narration falls back to the browser's Web Speech API (no MP3s).
const usingWebSpeech = audioManifest?.provider === 'webspeech';

// Runtime narration entries are built lazily from lesson content (Web Speech
// mode) and cached, so we never ship 44 hand-written scripts.
const webSpeechCache = {};

function buildWebSpeechEntry(lessonId) {
  if (webSpeechCache[lessonId]) return webSpeechCache[lessonId];
  const content = getLessonContent(lessonId);
  if (!content) return null;
  const meta = getLessonMeta(lessonId);
  const narration = buildNarration(content, meta);
  const entry = {
    lessonId,
    title: narration.title,
    audioFile: null,
    duration: narration.duration,
    sections: narration.sections,
    script: narration.script,
  };
  webSpeechCache[lessonId] = entry;
  return entry;
}

export function hasAudioForLesson(lessonId) {
  if (usingWebSpeech) return Boolean(getLessonContent(lessonId));
  if (!audioManifest?.lessons) return false;
  return audioManifest.lessons.some((l) => l.lessonId === lessonId);
}

export function getAudioEntry(lessonId) {
  if (usingWebSpeech) return buildWebSpeechEntry(lessonId);
  if (!audioManifest?.lessons) return null;
  return audioManifest.lessons.find((l) => l.lessonId === lessonId) ?? null;
}
