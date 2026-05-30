import { Link, useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  FileQuestion,
  Lock,
  Play,
} from 'lucide-react';
import { getModule, getModuleIndex, getQuiz, getAllModules } from '../lib/dataLoader.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';
import Badge from '../components/ui/Badge.jsx';
import RevealSection from '../components/ui/RevealSection.jsx';
import ModuleProgress from '../components/progress/ModuleProgress.jsx';
import { cx } from '../lib/utils.js';

function LessonRow({ lesson, index }) {
  const { isLessonComplete } = useProgress();
  const audio = useAudio();
  const done = isLessonComplete(lesson.id);
  const isActive = audio.currentLessonId === lesson.id;

  return (
    <div
      className={cx(
        'glass flex items-center gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-surface-hover'
      )}
    >
      <span className="shrink-0">
        {done ? (
          <CheckCircle2 size={20} style={{ color: 'var(--success)' }} aria-label="Completed" />
        ) : (
          <Circle size={20} className="text-body-muted" aria-hidden="true" />
        )}
      </span>

      <Link to={`/lesson/${lesson.id}`} className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="text-xs font-semibold tabular-nums text-body-muted">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="truncate font-medium text-body">{lesson.title}</span>
        </span>
        <span className="mt-1 flex items-center gap-3 text-xs text-body-muted">
          <span className="flex items-center gap-1">
            <Clock size={12} /> {lesson.duration}
          </span>
          <span className="capitalize">{lesson.type}</span>
        </span>
      </Link>

      <button
        type="button"
        onClick={() => audio.playOrToggle(lesson.id)}
        aria-label={isActive && audio.isPlaying ? `Pause ${lesson.title}` : `Play ${lesson.title}`}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-body-secondary hover:bg-white/5 hover:text-body"
      >
        <Play size={16} style={isActive && audio.isPlaying ? { color: 'var(--accent)' } : undefined} />
      </button>

      <Link
        to={`/lesson/${lesson.id}`}
        aria-label={`Open ${lesson.title}`}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-body-secondary hover:bg-white/5 hover:text-body"
      >
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}

export default function Module() {
  const { moduleId } = useParams();
  const mod = getModule(moduleId);
  const {
    moduleProgress,
    isModuleUnlocked,
    isModuleComplete,
    isLessonComplete,
    progress,
  } = useProgress();

  if (!mod) return <Navigate to="/" replace />;

  const unlocked = isModuleUnlocked(moduleId);
  const index = getModuleIndex(moduleId);
  const quiz = getQuiz(moduleId);
  const progressVal = moduleProgress(moduleId);
  const complete = isModuleComplete(moduleId);
  const allLessonsDone = mod.lessons.every((l) => isLessonComplete(l.id));
  const quizScore = progress.quizScores?.[moduleId];

  if (!unlocked) {
    const modules = getAllModules();
    const prev = modules[index - 1];
    return (
      <div className="glass mx-auto mt-10 max-w-md rounded-2xl p-8 text-center">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl" style={{ background: 'var(--surface-raised)' }}>
          <Lock size={24} className="text-body-muted" />
        </span>
        <h1 className="font-display text-xl font-semibold text-body">Module locked</h1>
        <p className="mt-2 text-body-secondary">
          Finish at least 80% of <strong className="text-body">{prev?.title}</strong> to unlock this
          module.
        </p>
        {prev && (
          <Link
            to={`/module/${prev.id}`}
            className="mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-medium text-white"
            style={{ background: 'var(--gradient-hero)' }}
          >
            Go to {prev.title} <ArrowRight size={16} />
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mb-3 flex items-center gap-2">
          <Badge tone="primary">Module {String(index + 1).padStart(2, '0')}</Badge>
          {complete && (
            <Badge tone="success" icon={CheckCircle2}>
              Complete
            </Badge>
          )}
        </div>
        <h1 className="font-display text-3xl font-bold text-body">{mod.title}</h1>
        <p className="mt-3 max-w-2xl text-body-secondary">{mod.description}</p>

        <div className="mt-5 flex items-center gap-4 text-sm text-body-muted">
          <span className="flex items-center gap-1.5">
            <BookOpen size={15} /> {mod.lessons.length} lessons
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={15} /> {mod.duration}
          </span>
        </div>

        <div className="mt-4 max-w-md">
          <div className="mb-1.5 flex justify-between text-xs text-body-muted">
            <span>Module progress</span>
            <span>{Math.round(progressVal * 100)}%</span>
          </div>
          <ModuleProgress value={progressVal} />
        </div>
      </motion.header>

      {/* Lessons */}
      <section className="space-y-2.5">
        {mod.lessons.map((lesson, i) => (
          <RevealSection key={lesson.id} index={i % 4}>
            <LessonRow lesson={lesson} index={i} />
          </RevealSection>
        ))}
      </section>

      {/* Quiz */}
      {quiz && (
        <RevealSection>
          <div
            className="glass flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: 'var(--glass-border)' }}
          >
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: 'rgba(34,211,238,0.14)' }}>
                <FileQuestion size={20} style={{ color: 'var(--accent)' }} />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-body">
                  {quiz.quizTitle ?? 'Module quiz'}
                </h2>
                <p className="text-sm text-body-secondary">
                  {quiz.questions.length} questions to check your understanding.
                  {quizScore && (
                    <span className="ml-1 text-body-muted">
                      Best: {quizScore.score}/{quizScore.total}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Link
              to={`/quiz/${moduleId}`}
              className={cx(
                'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-medium',
                allLessonsDone ? 'text-white' : 'glass text-body hover:bg-surface-hover'
              )}
              style={allLessonsDone ? { background: 'var(--gradient-hero)' } : undefined}
            >
              {quizScore ? 'Retake quiz' : 'Start quiz'} <ArrowRight size={16} />
            </Link>
          </div>
        </RevealSection>
      )}
    </div>
  );
}
