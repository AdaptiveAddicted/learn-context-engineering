import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { STORAGE_KEYS, MODULE_UNLOCK_THRESHOLD } from '../lib/constants.js';
import { todayKey, daysBetween } from '../lib/utils.js';
import {
  getAllModules,
  getTotalLessons,
  getModuleIndex,
} from '../lib/dataLoader.js';

// ---------------------------------------------------------------------------
// Shape of persisted progress (see progress-tracking skill).
// ---------------------------------------------------------------------------
const defaultProgress = {
  completedLessons: [],
  quizScores: {}, // moduleId -> { score, total, attempts, lastAttempt }
  currentLesson: null,
  bookmarks: [],
  startedAt: null,
  lastActiveAt: null,
  streakDays: 0,
  longestStreak: 0,
};

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.progress);
    if (!raw) return { ...defaultProgress };
    return { ...defaultProgress, ...JSON.parse(raw) };
  } catch {
    return { ...defaultProgress };
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'COMPLETE_LESSON': {
      if (state.completedLessons.includes(action.lessonId)) return state;
      return {
        ...state,
        completedLessons: [...state.completedLessons, action.lessonId],
      };
    }
    case 'UNCOMPLETE_LESSON':
      return {
        ...state,
        completedLessons: state.completedLessons.filter((id) => id !== action.lessonId),
      };
    case 'SET_CURRENT':
      return { ...state, currentLesson: action.lessonId };
    case 'RECORD_QUIZ': {
      const prev = state.quizScores[action.moduleId];
      return {
        ...state,
        quizScores: {
          ...state.quizScores,
          [action.moduleId]: {
            score: action.score,
            total: action.total,
            attempts: (prev?.attempts ?? 0) + 1,
            lastAttempt: new Date().toISOString(),
          },
        },
      };
    }
    case 'TOGGLE_BOOKMARK': {
      const has = state.bookmarks.includes(action.lessonId);
      return {
        ...state,
        bookmarks: has
          ? state.bookmarks.filter((id) => id !== action.lessonId)
          : [...state.bookmarks, action.lessonId],
      };
    }
    case 'TOUCH_ACTIVITY': {
      const today = todayKey();
      const startedAt = state.startedAt ?? new Date().toISOString();
      const last = state.lastActiveAt ? state.lastActiveAt.slice(0, 10) : null;
      let streakDays = state.streakDays || 0;
      if (last !== today) {
        const gap = last ? daysBetween(last, today) : null;
        if (gap === 1) streakDays += 1;
        else if (gap === null || gap > 1) streakDays = 1;
      } else if (streakDays === 0) {
        streakDays = 1;
      }
      return {
        ...state,
        startedAt,
        lastActiveAt: new Date().toISOString(),
        streakDays,
        longestStreak: Math.max(state.longestStreak || 0, streakDays),
      };
    }
    case 'RESET':
      return { ...defaultProgress };
    case 'HYDRATE':
      return action.state;
    default:
      return state;
  }
}

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [progress, dispatch] = useReducer(reducer, undefined, load);

  // Mark activity (for streaks) once on mount.
  useEffect(() => {
    dispatch({ type: 'TOUCH_ACTIVITY' });
  }, []);

  // Debounced persistence.
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
      } catch {
        /* storage may be full or blocked — ignore */
      }
    }, 500);
    return () => clearTimeout(t);
  }, [progress]);

  const completeLesson = useCallback(
    (lessonId) => dispatch({ type: 'COMPLETE_LESSON', lessonId }),
    []
  );
  const uncompleteLesson = useCallback(
    (lessonId) => dispatch({ type: 'UNCOMPLETE_LESSON', lessonId }),
    []
  );
  const setCurrentLesson = useCallback(
    (lessonId) => dispatch({ type: 'SET_CURRENT', lessonId }),
    []
  );
  const recordQuiz = useCallback(
    (moduleId, score, total) => dispatch({ type: 'RECORD_QUIZ', moduleId, score, total }),
    []
  );
  const toggleBookmark = useCallback(
    (lessonId) => dispatch({ type: 'TOGGLE_BOOKMARK', lessonId }),
    []
  );
  const resetProgress = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEYS.progress);
    } catch {
      /* ignore */
    }
    dispatch({ type: 'RESET' });
  }, []);

  // ---- Derived selectors -------------------------------------------------
  const modules = getAllModules();
  const totalLessons = getTotalLessons();

  const isLessonComplete = useCallback(
    (lessonId) => progress.completedLessons.includes(lessonId),
    [progress.completedLessons]
  );

  const moduleProgress = useCallback(
    (moduleId) => {
      const mod = modules.find((m) => m.id === moduleId);
      if (!mod || mod.lessons.length === 0) return 0;
      const done = mod.lessons.filter((l) =>
        progress.completedLessons.includes(l.id)
      ).length;
      return done / mod.lessons.length;
    },
    [modules, progress.completedLessons]
  );

  const isModuleUnlocked = useCallback(
    (moduleId) => {
      const idx = getModuleIndex(moduleId);
      if (idx <= 0) return true;
      const prev = modules[idx - 1];
      return moduleProgress(prev.id) >= MODULE_UNLOCK_THRESHOLD;
    },
    [modules, moduleProgress]
  );

  const isModuleComplete = useCallback(
    (moduleId) => moduleProgress(moduleId) >= 1,
    [moduleProgress]
  );

  const overallProgress = useMemo(
    () => (totalLessons === 0 ? 0 : progress.completedLessons.length / totalLessons),
    [progress.completedLessons.length, totalLessons]
  );

  const isCourseComplete = useMemo(
    () => totalLessons > 0 && progress.completedLessons.length >= totalLessons,
    [progress.completedLessons.length, totalLessons]
  );

  const value = useMemo(
    () => ({
      progress,
      totalLessons,
      completeLesson,
      uncompleteLesson,
      setCurrentLesson,
      recordQuiz,
      toggleBookmark,
      resetProgress,
      isLessonComplete,
      moduleProgress,
      isModuleUnlocked,
      isModuleComplete,
      overallProgress,
      isCourseComplete,
    }),
    [
      progress,
      totalLessons,
      completeLesson,
      uncompleteLesson,
      setCurrentLesson,
      recordQuiz,
      toggleBookmark,
      resetProgress,
      isLessonComplete,
      moduleProgress,
      isModuleUnlocked,
      isModuleComplete,
      overallProgress,
      isCourseComplete,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used within <ProgressProvider>');
  return ctx;
}
