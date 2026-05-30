import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext.jsx';
import { SPEED_OPTIONS } from '../../lib/constants.js';
import { formatTime } from '../../lib/utils.js';
import { getAudioEntry } from '../../lib/dataLoader.js';

/** Expanded audio sheet: large seek bar with section markers, volume, speed. */
export default function AudioPlayer() {
  const audio = useAudio();
  const open = audio.expanded && Boolean(audio.currentLessonId);
  const dialogRef = useRef(null);
  const entry = getAudioEntry(audio.currentLessonId);
  const sections = entry?.sections ?? [];

  // Focus management + Escape to close.
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    dialogRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') audio.setExpanded(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (prev && prev.focus) prev.focus();
    };
  }, [open, audio]);

  const pct = audio.duration > 0 ? (audio.currentTime / audio.duration) * 100 : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => audio.setExpanded(false)}
            aria-hidden="true"
          />
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Audio player"
            initial={{ y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="glass relative z-10 m-3 w-full max-w-[500px] rounded-2xl p-6 outline-none"
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium text-body-secondary">
                <Headphones size={16} style={{ color: 'var(--accent)' }} /> Now playing
              </span>
              <button
                onClick={() => audio.setExpanded(false)}
                aria-label="Collapse player"
                className="grid h-9 w-9 place-items-center rounded-full text-body-muted hover:bg-white/5 hover:text-body"
              >
                <ChevronDown size={18} />
              </button>
            </div>

            <div className="mb-1 text-center">
              <div
                className="mx-auto mb-4 grid h-24 w-24 place-items-center rounded-2xl"
                style={{ background: 'var(--gradient-hero)' }}
              >
                <Headphones size={36} className="text-white" />
              </div>
              <h2 className="font-display text-lg font-semibold text-body">
                {audio.currentTitle}
              </h2>
              <p className="mt-1 h-5 text-sm text-accent" aria-live="polite">
                {audio.currentSection?.title || ''}
              </p>
            </div>

            {/* Seek bar with section markers */}
            <div className="relative mt-4">
              <input
                type="range"
                min={0}
                max={audio.duration || 0}
                step={0.1}
                value={audio.currentTime}
                onChange={(e) => audio.seek(Number(e.target.value))}
                disabled={audio.usingFallback}
                aria-label="Seek"
                aria-valuemin={0}
                aria-valuemax={Math.round(audio.duration) || 0}
                aria-valuenow={Math.round(audio.currentTime)}
                className="audio-range w-full"
                style={{
                  background: `linear-gradient(to right, var(--accent) ${pct}%, var(--border) ${pct}%)`,
                }}
              />
              {audio.duration > 0 &&
                sections.map((s, i) => (
                  <span
                    key={i}
                    className="pointer-events-none absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
                    style={{
                      left: `${((s.start ?? 0) / audio.duration) * 100}%`,
                      background: 'var(--primary-hover)',
                    }}
                    aria-hidden="true"
                  />
                ))}
            </div>
            <div className="mt-1 flex justify-between text-xs text-body-muted">
              <span>{formatTime(audio.currentTime)}</span>
              <span>{formatTime(audio.duration)}</span>
            </div>

            {/* Transport */}
            <div className="mt-4 flex items-center justify-center gap-4">
              <button
                onClick={audio.skipBackward}
                aria-label="Skip back 15 seconds"
                disabled={audio.usingFallback}
                className="grid h-12 w-12 place-items-center rounded-full text-body-secondary hover:bg-white/5 hover:text-body disabled:opacity-30"
              >
                <SkipBack size={22} />
              </button>
              <button
                onClick={audio.toggle}
                aria-label={audio.isPlaying ? 'Pause' : 'Play'}
                className="grid h-14 w-14 place-items-center rounded-full text-white"
                style={{ background: 'var(--gradient-hero)' }}
              >
                {audio.isPlaying ? <Pause size={26} /> : <Play size={26} />}
              </button>
              <button
                onClick={audio.skipForward}
                aria-label="Skip forward 15 seconds"
                disabled={audio.usingFallback}
                className="grid h-12 w-12 place-items-center rounded-full text-body-secondary hover:bg-white/5 hover:text-body disabled:opacity-30"
              >
                <SkipForward size={22} />
              </button>
            </div>

            {/* Volume + speed */}
            <div className="mt-6 flex items-center gap-4">
              <button
                onClick={audio.toggleMute}
                aria-label={audio.isMuted ? 'Unmute' : 'Mute'}
                className="text-body-secondary hover:text-body"
              >
                {audio.isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audio.isMuted ? 0 : audio.volume}
                onChange={(e) => audio.setVolume(Number(e.target.value))}
                aria-label="Volume"
                className="audio-range flex-1"
                style={{
                  background: `linear-gradient(to right, var(--primary) ${
                    (audio.isMuted ? 0 : audio.volume) * 100
                  }%, var(--border) 0%)`,
                }}
              />
            </div>

            <div className="mt-5 flex items-center justify-center gap-2">
              {SPEED_OPTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => audio.setPlaybackRate(s)}
                  aria-pressed={audio.playbackRate === s}
                  className="rounded-full px-3 py-1 text-xs font-medium transition-colors"
                  style={{
                    background:
                      audio.playbackRate === s ? 'rgba(99,102,241,0.18)' : 'transparent',
                    color: audio.playbackRate === s ? 'var(--primary-hover)' : 'var(--text-muted)',
                  }}
                >
                  {s}x
                </button>
              ))}
            </div>

            {audio.usingFallback && (
              <p className="mt-4 text-center text-xs text-body-muted">
                Using your browser&apos;s built-in narration. Pre-recorded audio is not available
                for this lesson yet.
              </p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
