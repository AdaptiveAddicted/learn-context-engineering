import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  Lock,
  Play,
  Sparkles,
} from 'lucide-react';
import { getSyllabus } from '../lib/dataLoader.js';
import { useProgress } from '../context/ProgressContext.jsx';
import GradientText from '../components/ui/GradientText.jsx';
import Badge from '../components/ui/Badge.jsx';
import RevealSection from '../components/ui/RevealSection.jsx';
import { cx } from '../lib/utils.js';

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="glass flex items-center gap-3 rounded-xl px-4 py-3">
      <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: 'rgba(99,102,241,0.14)' }}>
        <Icon size={18} style={{ color: 'var(--primary)' }} />
      </span>
      <div>
        <p className="text-sm font-semibold text-body">{value}</p>
        <p className="text-xs text-body-muted">{label}</p>
      </div>
    </div>
  );
}

function ModuleCard({ mod, index }) {
  const { moduleProgress, isModuleUnlocked, isModuleComplete } = useProgress();
  const unlocked = isModuleUnlocked(mod.id);
  const complete = isModuleComplete(mod.id);
  const progress = moduleProgress(mod.id);

  const inner = (
    <motion.div
      whileHover={unlocked ? { y: -4 } : undefined}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      className={cx(
        'glass group relative flex h-full flex-col rounded-2xl p-5',
        !unlocked && 'opacity-60'
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className="grid h-10 w-10 place-items-center rounded-xl font-display text-sm font-bold text-white"
          style={{ background: unlocked ? 'var(--gradient-hero)' : 'var(--surface-raised)' }}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
        {complete ? (
          <Badge tone="success" icon={CheckCircle2}>
            Complete
          </Badge>
        ) : !unlocked ? (
          <Badge tone="muted" icon={Lock}>
            Locked
          </Badge>
        ) : progress > 0 ? (
          <Badge tone="accent">{Math.round(progress * 100)}%</Badge>
        ) : null}
      </div>

      <h3 className="mb-1.5 font-display text-base font-semibold text-body">{mod.title}</h3>
      <p className="mb-4 line-clamp-3 flex-1 text-sm text-body-secondary">{mod.description}</p>

      <div className="flex items-center justify-between text-xs text-body-muted">
        <span className="flex items-center gap-1.5">
          <BookOpen size={13} /> {mod.lessons.length} lessons
        </span>
        <span className="flex items-center gap-1.5">
          <Clock size={13} /> {mod.duration}
        </span>
      </div>

      {unlocked && (
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent opacity-0 transition-opacity group-hover:opacity-100">
          {progress > 0 ? 'Continue' : 'Start'} <ArrowRight size={14} />
        </span>
      )}
    </motion.div>
  );

  if (!unlocked) {
    return <div title="Complete the previous module to unlock">{inner}</div>;
  }
  return <Link to={`/module/${mod.id}`}>{inner}</Link>;
}

export default function Home() {
  const syllabus = getSyllabus();
  const { overallProgress, progress, totalLessons } = useProgress();
  const started = progress.completedLessons.length > 0;
  // Find first unfinished lesson for the CTA.
  const firstModule = syllabus.modules[0];
  const ctaLesson =
    syllabus.modules
      .flatMap((m) => m.lessons)
      .find((l) => !progress.completedLessons.includes(l.id)) ?? firstModule.lessons[0];

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="pt-4 text-center sm:pt-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Badge tone="primary" icon={Sparkles} className="mb-5">
            Interactive Tutorial
          </Badge>
          <h1 className="mx-auto max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            <GradientText>{syllabus.title}</GradientText>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-body-secondary">
            {syllabus.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={`/lesson/${ctaLesson.id}`}
              className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-medium text-white"
              style={{ background: 'var(--gradient-hero)', boxShadow: 'var(--glow-primary)' }}
            >
              <Play size={18} /> {started ? 'Continue learning' : 'Start learning'}
            </Link>
            <Link
              to="/progress"
              className="glass inline-flex items-center gap-2 rounded-xl px-6 py-3 font-medium text-body hover:bg-surface-hover"
            >
              View progress
            </Link>
          </div>

          {started && (
            <p className="mt-4 text-sm text-body-muted">
              You&apos;re {Math.round(overallProgress * 100)}% through the course
            </p>
          )}
        </motion.div>
      </section>

      {/* Stats */}
      <RevealSection>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat icon={Layers} label="Modules" value={syllabus.modules.length} />
          <Stat icon={BookOpen} label="Lessons" value={totalLessons} />
          <Stat icon={Clock} label="Duration" value={syllabus.totalDuration} />
          <Stat icon={GraduationCap} label="Level" value={syllabus.difficulty} />
        </div>
      </RevealSection>

      {/* Prerequisites */}
      {syllabus.prerequisites?.length > 0 && (
        <RevealSection>
          <div className="glass rounded-2xl p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-body">Prerequisites</h2>
            <div className="flex flex-wrap gap-2">
              {syllabus.prerequisites.map((p, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"
                  style={{ borderColor: 'var(--border)', color: 'var(--text-secondary)' }}
                >
                  {p.topic}
                  <Badge tone="muted">{p.level}</Badge>
                </span>
              ))}
            </div>
          </div>
        </RevealSection>
      )}

      {/* Module grid */}
      <section>
        <RevealSection>
          <h2 className="mb-5 font-display text-2xl font-bold text-body">Course modules</h2>
        </RevealSection>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {syllabus.modules.map((mod, i) => (
            <RevealSection key={mod.id} index={i % 3}>
              <ModuleCard mod={mod} index={i} />
            </RevealSection>
          ))}
        </div>
      </section>
    </div>
  );
}
