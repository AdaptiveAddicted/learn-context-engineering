import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, CheckCircle2, Circle, Home, Lock, BarChart3 } from 'lucide-react';
import { getAllModules } from '../../lib/dataLoader.js';
import { useProgress } from '../../context/ProgressContext.jsx';
import ProgressRing from '../ui/ProgressRing.jsx';
import { cx } from '../../lib/utils.js';

function ModuleRow({ mod, index }) {
  const { moduleProgress, isModuleUnlocked, isModuleComplete } = useProgress();
  const location = useLocation();
  const unlocked = isModuleUnlocked(mod.id);
  const complete = isModuleComplete(mod.id);
  const progress = moduleProgress(mod.id);
  const active = location.pathname === `/module/${mod.id}`;

  const Icon = complete ? CheckCircle2 : unlocked ? Circle : Lock;
  const iconColor = complete
    ? 'var(--success)'
    : unlocked
      ? 'var(--text-muted)'
      : 'var(--text-muted)';

  const content = (
    <>
      <Icon size={16} className="mt-0.5 shrink-0" style={{ color: iconColor }} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-1.5">
          <span className="text-[0.7rem] font-semibold tabular-nums text-body-muted">
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className={cx('truncate text-sm', active ? 'text-body' : 'text-body-secondary')}>
            {mod.title}
          </span>
        </span>
        {unlocked && progress > 0 && !complete && (
          <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full" style={{ background: 'var(--border)' }}>
            <span
              className="block h-full rounded-full"
              style={{ width: `${progress * 100}%`, background: 'var(--gradient-hero)' }}
            />
          </span>
        )}
      </span>
    </>
  );

  if (!unlocked) {
    return (
      <div
        className="flex cursor-not-allowed items-start gap-2.5 rounded-lg px-2.5 py-2 opacity-55"
        aria-disabled="true"
        title="Complete the previous module to unlock"
      >
        {content}
      </div>
    );
  }

  return (
    <NavLink
      to={`/module/${mod.id}`}
      aria-current={active ? 'step' : undefined}
      className={cx(
        'flex items-start gap-2.5 rounded-lg px-2.5 py-2 transition-colors',
        active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.04]'
      )}
    >
      {content}
    </NavLink>
  );
}

export default function Sidebar({ onNavigate }) {
  const modules = getAllModules();
  const { overallProgress, progress } = useProgress();

  return (
    <nav
      className="glass flex h-full flex-col rounded-2xl"
      aria-label="Course navigation"
      onClick={onNavigate}
    >
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-5 pb-4 pt-5">
        <span
          className="grid h-9 w-9 place-items-center rounded-xl"
          style={{ background: 'var(--gradient-hero)' }}
        >
          <BookOpen size={18} className="text-white" />
        </span>
        <span className="font-display text-base font-bold text-body">Context Forge</span>
      </div>

      {/* Overall progress */}
      <div className="flex items-center gap-3 px-5 pb-4">
        <ProgressRing value={overallProgress} size={64} stroke={6} label="done" />
        <div className="text-xs text-body-muted">
          <p className="font-medium text-body-secondary">
            {progress.completedLessons.length} lessons done
          </p>
          {progress.streakDays > 0 && (
            <p className="mt-0.5">🔥 {progress.streakDays}-day streak</p>
          )}
        </div>
      </div>

      {/* Primary links */}
      <div className="px-3 pb-2">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            cx(
              'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors',
              isActive ? 'bg-white/[0.06] text-body' : 'text-body-secondary hover:bg-white/[0.04]'
            )
          }
        >
          <Home size={16} aria-hidden="true" /> Overview
        </NavLink>
        <NavLink
          to="/progress"
          className={({ isActive }) =>
            cx(
              'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors',
              isActive ? 'bg-white/[0.06] text-body' : 'text-body-secondary hover:bg-white/[0.04]'
            )
          }
        >
          <BarChart3 size={16} aria-hidden="true" /> Progress
        </NavLink>
      </div>

      <div className="mx-5 my-2 border-t" style={{ borderColor: 'var(--border)' }} />

      {/* Module list */}
      <motion.div
        className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4"
        initial="hidden"
        animate="show"
      >
        <p className="px-2.5 pb-1.5 pt-1 text-[0.7rem] font-semibold uppercase tracking-wider text-body-muted">
          Modules
        </p>
        {modules.map((mod, i) => (
          <ModuleRow key={mod.id} mod={mod} index={i} />
        ))}
      </motion.div>
    </nav>
  );
}
