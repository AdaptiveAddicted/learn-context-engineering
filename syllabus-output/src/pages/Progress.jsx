import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  RotateCcw,
  Trophy,
  Bookmark,
} from 'lucide-react';
import { getAllModules, getLessonMeta } from '../lib/dataLoader.js';
import { useProgress } from '../context/ProgressContext.jsx';
import ProgressRing from '../components/ui/ProgressRing.jsx';
import ModuleProgress from '../components/progress/ModuleProgress.jsx';
import ConfettiEffect from '../components/ui/ConfettiEffect.jsx';
import Badge from '../components/ui/Badge.jsx';
import RevealSection from '../components/ui/RevealSection.jsx';

function StatCard({ icon: Icon, label, value, tint }) {
  return (
    <div className="glass flex items-center gap-3 rounded-xl px-4 py-4">
      <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: tint }}>
        <Icon size={20} />
      </span>
      <div>
        <p className="font-display text-xl font-bold text-body">{value}</p>
        <p className="text-xs text-body-muted">{label}</p>
      </div>
    </div>
  );
}

export default function Progress() {
  const modules = getAllModules();
  const {
    progress,
    totalLessons,
    overallProgress,
    moduleProgress,
    isModuleComplete,
    isCourseComplete,
    resetProgress,
  } = useProgress();
  const [confirming, setConfirming] = useState(false);

  const completedCount = progress.completedLessons.length;
  const quizCount = Object.keys(progress.quizScores ?? {}).length;

  return (
    <div className="space-y-10">
      <ConfettiEffect trigger={isCourseComplete} />

      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-bold text-body">Your progress</h1>
        <p className="mt-2 text-body-secondary">Track your journey through the course.</p>
      </motion.header>

      {/* Course complete banner */}
      {isCourseComplete && (
        <RevealSection>
          <div
            className="glass flex items-center gap-4 rounded-2xl p-6"
            style={{ boxShadow: 'var(--glow-success)' }}
          >
            <span className="grid h-14 w-14 place-items-center rounded-2xl" style={{ background: 'var(--gradient-hero)' }}>
              <Trophy size={26} className="text-white" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-body">Course complete!</h2>
              <p className="text-sm text-body-secondary">
                You finished all {totalLessons} lessons. Outstanding work.
              </p>
            </div>
          </div>
        </RevealSection>
      )}

      {/* Overview */}
      <RevealSection>
        <div className="glass flex flex-col items-center gap-6 rounded-2xl p-6 sm:flex-row sm:gap-8">
          <ProgressRing value={overallProgress} size={148} label="complete" />
          <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard
              icon={BookOpen}
              label="Lessons done"
              value={`${completedCount}/${totalLessons}`}
              tint="rgba(99,102,241,0.14)"
            />
            <StatCard
              icon={CheckCircle2}
              label="Modules complete"
              value={modules.filter((m) => isModuleComplete(m.id)).length}
              tint="rgba(52,211,153,0.14)"
            />
            <StatCard icon={Award} label="Quizzes taken" value={quizCount} tint="rgba(34,211,238,0.14)" />
            <StatCard
              icon={Flame}
              label="Day streak"
              value={progress.streakDays ?? 0}
              tint="rgba(251,191,36,0.14)"
            />
          </div>
        </div>
      </RevealSection>

      {/* Per-module breakdown */}
      <section>
        <RevealSection>
          <h2 className="mb-4 font-display text-xl font-bold text-body">Modules</h2>
        </RevealSection>
        <div className="space-y-3">
          {modules.map((mod, i) => {
            const val = moduleProgress(mod.id);
            const complete = isModuleComplete(mod.id);
            const quizScore = progress.quizScores?.[mod.id];
            return (
              <RevealSection key={mod.id} index={i % 4}>
                <Link
                  to={`/module/${mod.id}`}
                  className="glass block rounded-xl p-4 transition-colors hover:bg-surface-hover"
                >
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <span className="text-xs font-semibold tabular-nums text-body-muted">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-body">{mod.title}</span>
                      {complete && <CheckCircle2 size={16} style={{ color: 'var(--success)' }} />}
                    </span>
                    <span className="flex items-center gap-2">
                      {quizScore && (
                        <Badge tone="accent">
                          Quiz {quizScore.score}/{quizScore.total}
                        </Badge>
                      )}
                      <span className="text-sm tabular-nums text-body-muted">
                        {Math.round(val * 100)}%
                      </span>
                    </span>
                  </div>
                  <ModuleProgress value={val} />
                </Link>
              </RevealSection>
            );
          })}
        </div>
      </section>

      {/* Bookmarks */}
      {progress.bookmarks?.length > 0 && (
        <section>
          <RevealSection>
            <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-body">
              <Bookmark size={18} style={{ color: 'var(--warning)' }} /> Saved lessons
            </h2>
          </RevealSection>
          <div className="flex flex-wrap gap-2">
            {progress.bookmarks.map((id) => {
              const meta = getLessonMeta(id);
              if (!meta) return null;
              return (
                <Link
                  key={id}
                  to={`/lesson/${id}`}
                  className="glass rounded-lg px-3 py-2 text-sm text-body-secondary hover:bg-surface-hover hover:text-body"
                >
                  {meta.title}
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Reset */}
      <section className="border-t pt-6" style={{ borderColor: 'var(--border)' }}>
        {confirming ? (
          <div className="glass flex flex-col items-start gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-body-secondary">
              This clears all completed lessons, quiz scores, and streaks. This cannot be undone.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirming(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-body-secondary hover:text-body"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetProgress();
                  setConfirming(false);
                }}
                className="rounded-lg px-4 py-2 text-sm font-medium text-white"
                style={{ background: 'var(--error)' }}
              >
                Reset everything
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="inline-flex items-center gap-2 text-sm text-body-muted hover:text-body"
          >
            <RotateCcw size={15} /> Reset progress
          </button>
        )}
      </section>
    </div>
  );
}
