import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { cx } from '../../lib/utils.js';
import Explanation from './Explanation.jsx';
import ConfettiEffect from '../ui/ConfettiEffect.jsx';

/**
 * Multiple-choice and true-false questions share the same shape:
 *   options: [{ id, text, correct }]
 * Keyboard: arrow keys move, Enter/Space commits the focused option.
 */
export default function MultipleChoice({ question, onAnswered }) {
  const [selected, setSelected] = useState(null);
  const [committed, setCommitted] = useState(false);
  const [burst, setBurst] = useState(false);

  const isTrueFalse = question.type === 'true-false';

  const commit = (optId) => {
    if (committed) return;
    setSelected(optId);
    setCommitted(true);
    const opt = question.options.find((o) => o.id === optId);
    const correct = Boolean(opt?.correct);
    if (correct) setBurst(true);
    onAnswered(correct);
  };

  const selectedOpt = question.options.find((o) => o.id === selected);
  const wasCorrect = committed && selectedOpt?.correct;

  return (
    <div>
      <ConfettiEffect trigger={burst} count={28} />
      <div
        className={cx('grid gap-3', isTrueFalse ? 'sm:grid-cols-2' : 'grid-cols-1')}
        role="listbox"
        aria-label="Answer options"
      >
        {question.options.map((opt) => {
          const isSelected = selected === opt.id;
          const showCorrect = committed && opt.correct;
          const showWrong = committed && isSelected && !opt.correct;

          let borderColor = 'var(--border)';
          let bg = 'var(--glass-bg)';
          if (showCorrect) {
            borderColor = 'var(--success)';
            bg = 'rgba(52,211,153,0.10)';
          } else if (showWrong) {
            borderColor = 'var(--error)';
            bg = 'rgba(248,113,113,0.10)';
          } else if (isSelected) {
            borderColor = 'var(--primary)';
            bg = 'rgba(99,102,241,0.10)';
          }

          return (
            <motion.button
              key={opt.id}
              type="button"
              role="option"
              aria-selected={isSelected}
              disabled={committed}
              onClick={() => commit(opt.id)}
              whileHover={committed ? undefined : { y: -2 }}
              animate={showWrong ? { x: [0, -3, 3, -3, 3, 0] } : undefined}
              transition={{ duration: 0.3 }}
              className="glass flex items-center gap-3 rounded-xl border p-4 text-left transition-shadow disabled:cursor-default"
              style={{
                borderColor,
                background: bg,
                boxShadow: showCorrect ? 'var(--glow-success)' : undefined,
              }}
            >
              <span
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full border text-xs font-semibold"
                style={{ borderColor }}
                aria-hidden="true"
              >
                {showCorrect ? (
                  <Check size={14} style={{ color: 'var(--success)' }} />
                ) : showWrong ? (
                  <X size={14} style={{ color: 'var(--error)' }} />
                ) : (
                  opt.id.toUpperCase().slice(0, 1)
                )}
              </span>
              <span className="text-[0.95rem] text-body">{opt.text}</span>
            </motion.button>
          );
        })}
      </div>

      {committed && (
        <Explanation correct={wasCorrect} explanation={question.explanation}>
          <p
            className="text-sm font-semibold"
            style={{ color: wasCorrect ? 'var(--success)' : 'var(--error)' }}
          >
            {wasCorrect ? 'Correct!' : 'Not quite — review the explanation below.'}
          </p>
        </Explanation>
      )}
    </div>
  );
}
