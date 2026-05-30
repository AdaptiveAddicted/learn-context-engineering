import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Badge from '../ui/Badge.jsx';
import MultipleChoice from './MultipleChoice.jsx';
import CodeCompletion from './CodeCompletion.jsx';
import OrderingExercise from './OrderingExercise.jsx';
import CodingChallenge from './CodingChallenge.jsx';
import ScenarioQuestion from './ScenarioQuestion.jsx';
import QuizResults from './QuizResults.jsx';

const DIFFICULTY_TONE = { easy: 'success', medium: 'warning', hard: 'error' };

function QuestionRenderer({ question, onAnswered }) {
  switch (question.type) {
    case 'multiple-choice':
    case 'true-false':
      return <MultipleChoice question={question} onAnswered={onAnswered} />;
    case 'code-completion':
      return <CodeCompletion question={question} onAnswered={onAnswered} />;
    case 'ordering':
      return <OrderingExercise question={question} onAnswered={onAnswered} />;
    case 'coding-challenge':
      return <CodingChallenge question={question} onAnswered={onAnswered} />;
    case 'scenario':
      return <ScenarioQuestion question={question} onAnswered={onAnswered} />;
    default:
      return (
        <p className="text-body-muted">Unsupported question type: {question.type}</p>
      );
  }
}

const TYPE_LABEL = {
  'multiple-choice': 'Multiple choice',
  'true-false': 'True / False',
  'code-completion': 'Code completion',
  ordering: 'Ordering',
  'coding-challenge': 'Coding challenge',
  scenario: 'Scenario',
};

/**
 * Drives a quiz one question at a time, tracks score, and reports the final
 * result via `onComplete(score, total)`.
 */
export default function QuizContainer({ quiz, onComplete }) {
  const questions = quiz.questions ?? [];
  const [index, setIndex] = useState(0);
  const [answeredCurrent, setAnsweredCurrent] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  // Track which question ids have been scored to avoid double counting.
  const scored = useMemo(() => new Set(), []);

  const current = questions[index];
  const isLast = index === questions.length - 1;

  const handleAnswered = (correct) => {
    setAnsweredCurrent(true);
    if (!scored.has(current.id)) {
      scored.add(current.id);
      if (correct) setCorrectCount((c) => c + 1);
    }
  };

  const next = () => {
    if (isLast) {
      setFinished(true);
      onComplete?.(correctCount, questions.length);
    } else {
      setIndex((i) => i + 1);
      setAnsweredCurrent(false);
    }
  };

  const retry = () => {
    scored.clear();
    setCorrectCount(0);
    setIndex(0);
    setAnsweredCurrent(false);
    setFinished(false);
  };

  if (questions.length === 0) {
    return <p className="text-body-muted">No questions in this quiz.</p>;
  }

  if (finished) {
    return (
      <QuizResults
        score={correctCount}
        total={questions.length}
        onRetry={retry}
        onContinue={() => onComplete?.(correctCount, questions.length, true)}
      />
    );
  }

  return (
    <div>
      {/* Progress header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between text-sm text-body-muted">
          <span>
            Question {index + 1} of {questions.length}
          </span>
          <div className="flex items-center gap-2">
            <Badge tone={DIFFICULTY_TONE[current.difficulty] ?? 'muted'}>
              {current.difficulty}
            </Badge>
            <Badge tone="muted">{TYPE_LABEL[current.type] ?? current.type}</Badge>
          </div>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full"
          style={{ background: 'var(--border)' }}
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuemin={0}
          aria-valuemax={questions.length}
          aria-valuenow={index + (answeredCurrent ? 1 : 0)}
        >
          <motion.div
            className="h-full"
            style={{ background: 'var(--gradient-hero)' }}
            animate={{ width: `${((index + (answeredCurrent ? 1 : 0)) / questions.length) * 100}%` }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.25 }}
        >
          <h2 className="mb-5 font-display text-xl font-semibold leading-snug text-body">
            {current.question}
          </h2>
          <QuestionRenderer question={current} onAnswered={handleAnswered} />
        </motion.div>
      </AnimatePresence>

      {answeredCurrent && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 flex justify-end"
        >
          <button
            type="button"
            onClick={next}
            className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white"
            style={{ background: 'var(--gradient-hero)' }}
          >
            {isLast ? 'See results' : 'Next question'} <ArrowRight size={16} />
          </button>
        </motion.div>
      )}
    </div>
  );
}
