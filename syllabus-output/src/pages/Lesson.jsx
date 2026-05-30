import { useEffect } from 'react';
import { Link, useParams, useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Headphones,
  Play,
} from 'lucide-react';
import {
  getLessonContent,
  getLessonMeta,
  getAdjacentLessons,
  getModuleOfLesson,
  getModule,
} from '../lib/dataLoader.js';
import { useProgress } from '../context/ProgressContext.jsx';
import { useAudio } from '../context/AudioContext.jsx';
import ObjectivesCard from '../components/lesson/ObjectivesCard.jsx';
import LessonView from '../components/lesson/LessonView.jsx';
import Badge from '../components/ui/Badge.jsx';
import { cx } from '../lib/utils.js';

export default function Lesson() {
  const { lessonId } = useParams();
  const navigate = useNavigate();
  const content = getLessonContent(lessonId);
  const meta = getLessonMeta(lessonId);
  const {
    isLessonComplete,
    completeLesson,
    uncompleteLesson,
    setCurrentLesson,
    toggleBookmark,
    progress,
  } = useProgress();
  const audio = useAudio();

  useEffect(() => {
    if (lessonId) setCurrentLesson(lessonId);
  }, [lessonId, setCurrentLesson]);

  if (!content || !meta) return <Navigate to="/" replace />;

  const { prev, next } = getAdjacentLessons(lessonId);
  const moduleId = getModuleOfLesson(lessonId);
  const mod = moduleId ? getModule(moduleId) : null;
  const done = isLessonComplete(lessonId);
  const bookmarked = progress.bookmarks?.includes(lessonId);
  const sections = content.content?.sections ?? [];
  const isActiveAudio = audio.currentLessonId === lessonId;

  const handleComplete = () => {
    if (done) {
      uncompleteLesson(lessonId);
    } else {
      completeLesson(lessonId);
      if (next) {
        // Gentle nudge forward.
        setTimeout(() => navigate(`/lesson/${next}`), 600);
      }
    }
  };

  return (
    <article className="mx-auto max-w-content">
      {/* Header */}
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {mod && (
            <Link to={`/module/${mod.id}`}>
              <Badge tone="primary">{mod.title}</Badge>
            </Link>
          )}
          <Badge tone="muted" icon={Clock}>
            {meta.duration}
          </Badge>
          {meta.type && (
            <Badge tone="accent" className="capitalize">
              {meta.type}
            </Badge>
          )}
        </div>

        <h1 className="font-display text-3xl font-bold leading-tight text-body sm:text-4xl">
          {content.title}
        </h1>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => audio.playOrToggle(lessonId)}
            className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-body hover:bg-surface-hover"
          >
            <Play size={16} style={isActiveAudio && audio.isPlaying ? { color: 'var(--accent)' } : undefined} />
            {isActiveAudio && audio.isPlaying ? 'Pause audio' : 'Listen'}
          </button>
          <button
            type="button"
            onClick={() => {
              audio.playOrToggle(lessonId);
              audio.setListenMode(true);
            }}
            aria-label="Open listen mode"
            className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-body hover:bg-surface-hover sm:hidden"
          >
            <Headphones size={16} />
          </button>
          <button
            type="button"
            onClick={() => toggleBookmark(lessonId)}
            aria-pressed={bookmarked}
            aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark lesson'}
            className="glass inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-body hover:bg-surface-hover"
          >
            <Bookmark size={16} style={bookmarked ? { color: 'var(--warning)', fill: 'var(--warning)' } : undefined} />
            <span className="hidden sm:inline">{bookmarked ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </motion.header>

      {/* Objectives */}
      {meta.objectives?.length > 0 && (
        <div className="mb-10">
          <ObjectivesCard objectives={meta.objectives} />
        </div>
      )}

      {/* Body */}
      <LessonView sections={sections} />

      {/* Complete button */}
      <div className="mt-12 flex justify-center">
        <button
          type="button"
          onClick={handleComplete}
          className={cx(
            'inline-flex items-center gap-2 rounded-xl px-6 py-3 font-medium transition-all',
            done ? 'glass text-body' : 'text-white'
          )}
          style={done ? undefined : { background: 'var(--gradient-hero)', boxShadow: 'var(--glow-primary)' }}
        >
          {done ? (
            <>
              <CheckCircle2 size={18} style={{ color: 'var(--success)' }} /> Completed
            </>
          ) : (
            <>
              <Check size={18} /> Mark as complete
            </>
          )}
        </button>
      </div>

      {/* Prev / next nav */}
      <nav className="mt-10 grid gap-3 border-t pt-6 sm:grid-cols-2" style={{ borderColor: 'var(--border)' }}>
        {prev ? (
          <Link
            to={`/lesson/${prev}`}
            className="glass group flex items-center gap-3 rounded-xl px-4 py-3 hover:bg-surface-hover"
          >
            <ArrowLeft size={18} className="text-body-muted transition-transform group-hover:-translate-x-1" />
            <span className="min-w-0">
              <span className="block text-xs text-body-muted">Previous</span>
              <span className="block truncate text-sm font-medium text-body">
                {getLessonMeta(prev)?.title}
              </span>
            </span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to={`/lesson/${next}`}
            className="glass group flex items-center justify-end gap-3 rounded-xl px-4 py-3 text-right hover:bg-surface-hover"
          >
            <span className="min-w-0">
              <span className="block text-xs text-body-muted">Next</span>
              <span className="block truncate text-sm font-medium text-body">
                {getLessonMeta(next)?.title}
              </span>
            </span>
            <ArrowRight size={18} className="text-body-muted transition-transform group-hover:translate-x-1" />
          </Link>
        ) : mod ? (
          <Link
            to={`/quiz/${mod.id}`}
            className="group flex items-center justify-end gap-3 rounded-xl px-4 py-3 text-right text-white"
            style={{ background: 'var(--gradient-hero)' }}
          >
            <span>
              <span className="block text-xs text-white/80">Up next</span>
              <span className="block text-sm font-medium">Module quiz</span>
            </span>
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  );
}
