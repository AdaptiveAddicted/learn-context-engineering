import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { useAudio } from '../../context/AudioContext.jsx';
import { getLessonContent } from '../../lib/dataLoader.js';
import { formatTime } from '../../lib/utils.js';

/**
 * Full-screen listening experience for mobile. Large touch targets, key
 * takeaways, and swipe left/right for prev/next lesson.
 */
export default function ListenMode() {
  const audio = useAudio();
  const open = audio.listenMode && Boolean(audio.currentLessonId);
  const ref = useRef(null);

  const content = open ? getLessonContent(audio.currentLessonId) : null;
  const summary = content?.content?.sections?.find((s) => s.type === 'summary');
  const takeaways = summary?.keyTakeaways ?? [];
  const pct = audio.duration > 0 ? (audio.currentTime / audio.duration) * 100 : 0;

  useEffect(() => {
    if (!open) return undefined;
    ref.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') audio.setListenMode(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, audio]);

  const handleDragEnd = (_e, info) => {
    if (info.offset.x < -80) audio.nextLesson();
    else if (info.offset.x > 80) audio.prevLesson();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Listen mode"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex flex-col outline-none"
          style={{ background: 'var(--bg)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4">
            <button
              onClick={() => audio.setListenMode(false)}
              aria-label="Exit listen mode"
              className="grid h-11 w-11 place-items-center rounded-full text-body-secondary hover:text-body"
            >
              <ChevronDown size={24} />
            </button>
            <span className="text-sm font-medium text-body-muted">Listening</span>
            <button
              onClick={() => {
                audio.pause();
                audio.setListenMode(false);
              }}
              aria-label="Stop and close"
              className="grid h-11 w-11 place-items-center rounded-full text-body-muted hover:text-body"
            >
              <X size={22} />
            </button>
          </div>

          {/* Body (swipeable) */}
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={handleDragEnd}
            className="flex flex-1 flex-col items-center justify-center px-6 text-center"
          >
            <div
              className="mb-8 grid h-40 w-40 place-items-center rounded-3xl"
              style={{ background: 'var(--gradient-hero)', boxShadow: 'var(--glow-primary)' }}
            >
              <Play size={56} className="text-white" />
            </div>
            <h1 className="mb-2 font-display text-2xl font-bold text-body">
              {audio.currentTitle}
            </h1>
            <p className="h-6 text-accent" aria-live="polite">
              {audio.currentSection?.title || ''}
            </p>

            {takeaways.length > 0 && (
              <ul className="mt-6 max-w-sm space-y-2 text-left">
                {takeaways.slice(0, 4).map((t, i) => (
                  <li key={i} className="flex gap-2 text-sm text-body-secondary">
                    <span style={{ color: 'var(--success)' }}>•</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>

          {/* Controls */}
          <div className="p-6 pb-10">
            <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--border)' }}>
              <div className="h-full" style={{ width: `${pct}%`, background: 'var(--gradient-hero)' }} />
            </div>
            <div className="mb-6 flex justify-between text-xs text-body-muted">
              <span>{formatTime(audio.currentTime)}</span>
              <span>{formatTime(audio.duration)}</span>
            </div>
            <div className="flex items-center justify-center gap-8">
              <button
                onClick={audio.skipBackward}
                aria-label="Skip back 15 seconds"
                disabled={audio.usingFallback}
                className="grid h-16 w-16 place-items-center rounded-full text-body-secondary hover:text-body disabled:opacity-30"
              >
                <SkipBack size={30} />
              </button>
              <button
                onClick={audio.toggle}
                aria-label={audio.isPlaying ? 'Pause' : 'Play'}
                className="grid h-20 w-20 place-items-center rounded-full text-white"
                style={{ background: 'var(--gradient-hero)' }}
              >
                {audio.isPlaying ? <Pause size={36} /> : <Play size={36} />}
              </button>
              <button
                onClick={audio.skipForward}
                aria-label="Skip forward 15 seconds"
                disabled={audio.usingFallback}
                className="grid h-16 w-16 place-items-center rounded-full text-body-secondary hover:text-body disabled:opacity-30"
              >
                <SkipForward size={30} />
              </button>
            </div>
            <p className="mt-6 text-center text-xs text-body-muted">
              Swipe left or right to change lessons
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
