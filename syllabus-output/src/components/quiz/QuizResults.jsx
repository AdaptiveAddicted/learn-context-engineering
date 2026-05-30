import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, ArrowRight, Award } from 'lucide-react';
import ProgressRing from '../ui/ProgressRing.jsx';
import ConfettiEffect from '../ui/ConfettiEffect.jsx';
import { letterGrade, prefersReducedMotion } from '../../lib/utils.js';

/** Animated quiz results: score counter, grade ring, retry / continue. */
export default function QuizResults({ score, total, onRetry, onContinue }) {
  const ratio = total > 0 ? score / total : 0;
  const passed = ratio >= 0.7;
  const perfect = score === total && total > 0;
  const [count, setCount] = useState(prefersReducedMotion() ? score : 0);
  const raf = useRef();

  useEffect(() => {
    if (prefersReducedMotion()) {
      setCount(score);
      return undefined;
    }
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 900);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * score));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [score]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass mx-auto max-w-md rounded-2xl p-8 text-center"
    >
      <ConfettiEffect trigger={perfect} />
      <div className="mb-2 flex justify-center">
        <ProgressRing value={ratio} label={`Grade ${letterGrade(ratio)}`} size={148} />
      </div>
      <p className="font-display text-3xl font-bold text-body">
        {count} <span className="text-body-muted">/ {total}</span>
      </p>
      <p className="mt-2 text-body-secondary">
        {perfect
          ? 'Perfect score — mastered!'
          : passed
            ? 'Nice work — you passed this check.'
            : 'Keep going — review the lessons and try again.'}
      </p>

      {perfect && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium"
          style={{ background: 'rgba(52,211,153,0.14)', color: 'var(--success)' }}>
          <Award size={16} /> Mastered badge earned
        </div>
      )}

      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium text-body-secondary hover:text-body"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          <RotateCcw size={16} /> Retry
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white"
          style={{ background: 'var(--gradient-hero)' }}
        >
          Continue <ArrowRight size={16} />
        </button>
      </div>
    </motion.div>
  );
}
