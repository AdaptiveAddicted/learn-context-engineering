import { useState } from 'react';
import { Link, useParams, useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import { getQuiz, getModule, getModuleIndex, getAllModules } from '../lib/dataLoader.js';
import { useProgress } from '../context/ProgressContext.jsx';
import QuizContainer from '../components/quiz/QuizContainer.jsx';
import Badge from '../components/ui/Badge.jsx';

export default function Quiz() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const quiz = getQuiz(moduleId);
  const mod = getModule(moduleId);
  const { recordQuiz } = useProgress();
  const [recorded, setRecorded] = useState(false);

  if (!quiz || !mod) return <Navigate to="/" replace />;

  const handleComplete = (score, total, dismissed = false) => {
    if (!recorded) {
      recordQuiz(moduleId, score, total);
      setRecorded(true);
    }
    if (dismissed) {
      // "Continue" pressed on the results screen → advance to next module.
      const modules = getAllModules();
      const next = modules[getModuleIndex(moduleId) + 1];
      navigate(next ? `/module/${next.id}` : '/progress');
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <Link
          to={`/module/${moduleId}`}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-body-muted hover:text-body"
        >
          <ArrowLeft size={15} /> Back to {mod.title}
        </Link>
        <div className="mb-3 flex items-center gap-2">
          <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: 'rgba(34,211,238,0.14)' }}>
            <FileQuestion size={20} style={{ color: 'var(--accent)' }} />
          </span>
          <Badge tone="accent">{quiz.questions.length} questions</Badge>
        </div>
        <h1 className="font-display text-2xl font-bold text-body">
          {quiz.quizTitle ?? `${mod.title} quiz`}
        </h1>
      </motion.header>

      <div className="glass rounded-2xl p-6 sm:p-8">
        <QuizContainer quiz={quiz} onComplete={handleComplete} />
      </div>
    </div>
  );
}
