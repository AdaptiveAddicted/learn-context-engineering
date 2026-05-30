import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp, Headphones, Pause, Play, SkipBack, SkipForward, X } from 'lucide-react';
import { useAudio } from '../../context/AudioContext.jsx';
import { formatTime, prefersReducedMotion } from '../../lib/utils.js';

/**
 * Floating glass mini-player. Persists across navigation (rendered in Layout
 * outside the routes). Hidden until the user starts audio.
 */
export default function AudioMiniPlayer() {
  const audio = useAudio();
  const visible = Boolean(audio.currentLessonId);
  const progress = audio.duration > 0 ? (audio.currentTime / audio.duration) * 100 : 0;
  const pulse = audio.isPlaying && !prefersReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="glass fixed inset-x-0 bottom-0 z-40 border-t"
          style={{ borderColor: 'var(--glass-border)' }}
          role="region"
          aria-label="Audio player"
        >
          {/* Thin progress bar */}
          <div
            className="h-[3px] w-full"
            style={{ background: 'var(--border)' }}
            role="progressbar"
            aria-label="Audio progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
          >
            <div
              className="h-full transition-[width] duration-300"
              style={{ width: `${progress}%`, background: 'var(--gradient-hero)' }}
            />
          </div>

          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
            {/* Lesson info */}
            <button
              onClick={() => audio.setExpanded(true)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
              aria-label="Open expanded player"
            >
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg"
                style={{ background: 'var(--gradient-hero)' }}
              >
                <Headphones size={18} className="text-white" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-body">
                  {audio.currentTitle || 'Lesson audio'}
                </span>
                <span className="block truncate text-xs text-body-muted">
                  {audio.usingFallback
                    ? 'Browser narration'
                    : `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`}
                </span>
              </span>
            </button>

            {/* Transport */}
            <div className="flex items-center gap-1">
              <button
                onClick={audio.skipBackward}
                aria-label="Skip back 15 seconds"
                disabled={audio.usingFallback}
                className="grid h-11 w-11 place-items-center rounded-full text-body-secondary hover:bg-white/5 hover:text-body disabled:opacity-30"
              >
                <SkipBack size={18} />
              </button>
              <button
                onClick={audio.toggle}
                aria-label={audio.isPlaying ? 'Pause' : 'Play'}
                className="grid h-11 w-11 place-items-center rounded-full text-white"
                style={{ background: 'var(--gradient-hero)' }}
              >
                <span className={pulse ? 'pulse-playing rounded-full' : undefined}>
                  {audio.isPlaying ? <Pause size={18} /> : <Play size={18} />}
                </span>
              </button>
              <button
                onClick={audio.skipForward}
                aria-label="Skip forward 15 seconds"
                disabled={audio.usingFallback}
                className="grid h-11 w-11 place-items-center rounded-full text-body-secondary hover:bg-white/5 hover:text-body disabled:opacity-30"
              >
                <SkipForward size={18} />
              </button>
            </div>

            {/* Speed + expand + close */}
            <div className="flex items-center gap-1">
              <button
                onClick={audio.cyclePlaybackRate}
                aria-label={`Playback speed ${audio.playbackRate}x`}
                className="hidden h-11 min-w-[44px] items-center justify-center rounded-lg px-2 text-xs font-medium sm:flex"
                style={{ color: 'var(--accent)' }}
              >
                {audio.playbackRate}x
              </button>
              <button
                onClick={() => audio.setExpanded(true)}
                aria-label="Expand player"
                className="grid h-11 w-11 place-items-center rounded-full text-body-secondary hover:bg-white/5 hover:text-body"
              >
                <ChevronUp size={18} />
              </button>
              <button
                onClick={() => {
                  audio.pause();
                  audio.setExpanded(false);
                }}
                aria-label="Close player"
                className="grid h-11 w-11 place-items-center rounded-full text-body-muted hover:bg-white/5 hover:text-body"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
