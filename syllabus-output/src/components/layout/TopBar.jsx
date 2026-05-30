import { Link, useLocation } from 'react-router-dom';
import { Headphones, Menu, ChevronRight } from 'lucide-react';
import { getModule, getLessonMeta, getModuleOfLesson, getQuiz } from '../../lib/dataLoader.js';
import { useProgress } from '../../context/ProgressContext.jsx';
import { useAudio } from '../../context/AudioContext.jsx';

/** Builds a breadcrumb trail from the current route. */
function useBreadcrumb() {
  const { pathname } = useLocation();
  const parts = pathname.split('/').filter(Boolean);
  const crumbs = [{ label: 'Home', to: '/' }];

  if (parts[0] === 'module' && parts[1]) {
    const mod = getModule(parts[1]);
    if (mod) crumbs.push({ label: mod.title, to: `/module/${mod.id}` });
  } else if (parts[0] === 'lesson' && parts[1]) {
    const moduleId = getModuleOfLesson(parts[1]);
    const mod = moduleId ? getModule(moduleId) : null;
    const lesson = getLessonMeta(parts[1]);
    if (mod) crumbs.push({ label: mod.title, to: `/module/${mod.id}` });
    if (lesson) crumbs.push({ label: lesson.title, to: `/lesson/${parts[1]}` });
  } else if (parts[0] === 'quiz' && parts[1]) {
    const mod = getModule(parts[1]);
    const quiz = getQuiz(parts[1]);
    if (mod) crumbs.push({ label: mod.title, to: `/module/${mod.id}` });
    crumbs.push({ label: quiz?.quizTitle ?? 'Quiz', to: `/quiz/${parts[1]}` });
  } else if (parts[0] === 'progress') {
    crumbs.push({ label: 'Progress', to: '/progress' });
  }
  return crumbs;
}

export default function TopBar({ onMenuClick }) {
  const crumbs = useBreadcrumb();
  const { overallProgress } = useProgress();
  const audio = useAudio();

  return (
    <header
      className="glass sticky top-0 z-30 flex items-center gap-3 rounded-2xl px-4 py-2.5"
      style={{ borderColor: 'var(--glass-border)' }}
    >
      {/* Mobile menu */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
        className="grid h-10 w-10 place-items-center rounded-lg text-body-secondary hover:bg-white/5 hover:text-body lg:hidden"
      >
        <Menu size={20} />
      </button>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1 text-sm">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={c.to} className="flex min-w-0 items-center gap-1">
                {i > 0 && <ChevronRight size={14} className="shrink-0 text-body-muted" aria-hidden="true" />}
                {last ? (
                  <span className="truncate font-medium text-body" aria-current="page">
                    {c.label}
                  </span>
                ) : (
                  <Link to={c.to} className="truncate text-body-muted hover:text-body-secondary">
                    {c.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Overall progress (compact) */}
      <div className="hidden items-center gap-2 sm:flex" aria-hidden="true">
        <div className="h-1.5 w-24 overflow-hidden rounded-full" style={{ background: 'var(--border)' }}>
          <div
            className="h-full rounded-full"
            style={{ width: `${overallProgress * 100}%`, background: 'var(--gradient-hero)' }}
          />
        </div>
        <span className="text-xs font-medium tabular-nums text-body-muted">
          {Math.round(overallProgress * 100)}%
        </span>
      </div>

      {/* Audio toggle */}
      <button
        type="button"
        onClick={() => {
          if (audio.currentLessonId) audio.setExpanded(true);
        }}
        aria-label="Audio player"
        disabled={!audio.currentLessonId}
        className="grid h-10 w-10 place-items-center rounded-lg text-body-secondary hover:bg-white/5 hover:text-body disabled:opacity-40"
      >
        <Headphones size={18} style={audio.isPlaying ? { color: 'var(--accent)' } : undefined} />
      </button>
    </header>
  );
}
