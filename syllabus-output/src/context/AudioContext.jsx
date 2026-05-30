import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { STORAGE_KEYS, SKIP_SECONDS, SPEED_OPTIONS } from '../lib/constants.js';
import { clamp } from '../lib/utils.js';
import { chunkScript } from '../lib/narration.js';
import {
  getSyllabus,
  getAudioManifest,
  getAudioEntry,
  getLessonMeta,
  getAdjacentLessons,
} from '../lib/dataLoader.js';
import useMediaSession from '../hooks/useMediaSession.js';

const AudioContext = createContext(null);

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.audio);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AudioProvider({ children }) {
  const manifest = getAudioManifest();
  const syllabus = getSyllabus();
  const saved = loadSaved();

  // A single, reused HTMLAudioElement.
  const audioRef = useRef(null);
  if (audioRef.current === null && typeof Audio !== 'undefined') {
    audioRef.current = new Audio();
  }

  const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;
  // Audio is "available" if we have MP3s OR the Web Speech fallback.
  const audioAvailable = Boolean(manifest?.lessons?.length) || hasWebSpeech;

  const [state, setState] = useState({
    currentLessonId: saved?.lastLessonId ?? null,
    currentTitle: '',
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    playbackRate: saved?.playbackRate ?? 1,
    volume: saved?.volume ?? 0.8,
    isMuted: saved?.isMuted ?? false,
    currentSection: null,
    isLoading: false,
    error: null,
    usingFallback: false,
    expanded: false,
    listenMode: false,
  });

  const stateRef = useRef(state);
  stateRef.current = state;

  // Web Speech fallback bookkeeping: a progress timer and a generation token
  // that invalidates stale utterance callbacks when the lesson changes.
  const fallbackTimerRef = useRef(null);
  const fallbackTokenRef = useRef(0);

  // ---- Persist a small slice of state (debounced) ------------------------
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEYS.audio,
          JSON.stringify({
            lastLessonId: state.currentLessonId,
            lastPosition: state.currentTime,
            playbackRate: state.playbackRate,
            volume: state.volume,
            isMuted: state.isMuted,
          })
        );
      } catch {
        /* ignore */
      }
    }, 500);
    return () => clearTimeout(t);
  }, [state.currentLessonId, state.currentTime, state.playbackRate, state.volume, state.isMuted]);

  // ---- Wire native <audio> events ---------------------------------------
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const onTime = () => {
      const t = audio.currentTime;
      const entry = getAudioEntry(stateRef.current.currentLessonId);
      let section = null;
      if (entry?.sections) {
        for (const s of entry.sections) {
          if (t >= (s.start ?? 0)) section = s;
        }
      }
      setState((p) => ({ ...p, currentTime: t, currentSection: section }));
    };
    const onMeta = () => setState((p) => ({ ...p, duration: audio.duration || 0 }));
    const onEnd = () => {
      const { next } = getAdjacentLessons(stateRef.current.currentLessonId || '');
      if (next && getAudioEntry(next)) {
        // eslint-disable-next-line no-use-before-define
        playLesson(next);
      } else {
        setState((p) => ({ ...p, isPlaying: false }));
      }
    };
    const onPlay = () => setState((p) => ({ ...p, isPlaying: true }));
    const onPause = () => setState((p) => ({ ...p, isPlaying: false }));
    const onError = () =>
      setState((p) => ({ ...p, error: 'Audio failed to load', isLoading: false, isPlaying: false }));

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('ended', onEnd);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('ended', onEnd);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---- Web Speech fallback ----------------------------------------------
  const clearFallbackTimer = useCallback(() => {
    if (fallbackTimerRef.current) {
      clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
  }, []);

  // Speak a lesson with the browser's built-in voices, reading the *actual*
  // converted lesson script. Drives an estimated progress clock + section
  // indicator and auto-advances to the next lesson on completion.
  const speakFallback = useCallback(
    (lessonId, title) => {
      if (!hasWebSpeech) {
        setState((p) => ({ ...p, error: 'Audio unavailable', usingFallback: false }));
        return;
      }

      const entry = getAudioEntry(lessonId);
      const script = entry?.script;
      const sections = entry?.sections ?? [];
      const duration = entry?.duration ?? 0;

      window.speechSynthesis.cancel();
      clearFallbackTimer();
      const token = ++fallbackTokenRef.current;

      const voices = window.speechSynthesis.getVoices();
      const voice =
        voices.find((v) => /Aria/i.test(v.name) && v.lang.startsWith('en')) ||
        voices.find((v) => v.name.includes('Google') && v.lang.startsWith('en')) ||
        voices.find((v) => v.lang.startsWith('en')) ||
        null;

      const chunks = script
        ? chunkScript(script)
        : [`${title}. Audio narration is not available for this lesson yet. You can read it below.`];

      const speakChunk = (i) => {
        if (token !== fallbackTokenRef.current) return; // superseded
        if (i >= chunks.length) {
          clearFallbackTimer();
          setState((p) => ({ ...p, currentTime: duration }));
          const { next } = getAdjacentLessons(lessonId);
          if (next && getAudioEntry(next)) {
            // eslint-disable-next-line no-use-before-define
            playLesson(next);
          } else {
            setState((p) => ({ ...p, isPlaying: false }));
          }
          return;
        }
        const u = new SpeechSynthesisUtterance(chunks[i]);
        u.rate = stateRef.current.playbackRate;
        u.volume = stateRef.current.isMuted ? 0 : stateRef.current.volume;
        if (voice) u.voice = voice;
        u.onend = () => {
          if (token === fallbackTokenRef.current) speakChunk(i + 1);
        };
        u.onerror = () => {
          if (token === fallbackTokenRef.current) speakChunk(i + 1);
        };
        window.speechSynthesis.speak(u);
      };

      setState((p) => ({
        ...p,
        currentLessonId: lessonId,
        currentTitle: title,
        usingFallback: true,
        isPlaying: true,
        isLoading: false,
        error: null,
        currentTime: 0,
        duration,
        currentSection: sections[0] ?? null,
      }));

      // Estimated progress clock (Web Speech gives no real timing).
      let elapsed = 0;
      let last = Date.now();
      fallbackTimerRef.current = setInterval(() => {
        if (token !== fallbackTokenRef.current) return;
        const now = Date.now();
        if (stateRef.current.isPlaying) {
          elapsed += ((now - last) / 1000) * (stateRef.current.playbackRate || 1);
        }
        last = now;
        const t = duration ? Math.min(elapsed, duration) : elapsed;
        let section = sections[0] ?? null;
        for (const s of sections) {
          if (t >= (s.start ?? 0)) section = s;
        }
        setState((p) => ({ ...p, currentTime: t, currentSection: section }));
      }, 250);

      speakChunk(0);
    },
    [hasWebSpeech, clearFallbackTimer]
  );

  // ---- Core transport ----------------------------------------------------
  const playLesson = useCallback(
    (lessonId) => {
      const meta = getLessonMeta(lessonId);
      const title = meta?.title ?? 'Lesson';
      const entry = getAudioEntry(lessonId);
      const audio = audioRef.current;

      if (!entry?.audioFile || !audio) {
        speakFallback(lessonId, title);
        return;
      }

      if (hasWebSpeech) window.speechSynthesis.cancel();
      clearFallbackTimer();
      fallbackTokenRef.current += 1;

      if (stateRef.current.currentLessonId !== lessonId) {
        audio.src = entry.audioFile;
        audio.currentTime = 0;
      }
      audio.playbackRate = stateRef.current.playbackRate;
      audio.volume = stateRef.current.isMuted ? 0 : stateRef.current.volume;
      setState((p) => ({
        ...p,
        currentLessonId: lessonId,
        currentTitle: title,
        usingFallback: false,
        isLoading: true,
        error: null,
      }));
      audio
        .play()
        .then(() => setState((p) => ({ ...p, isLoading: false })))
        .catch((err) => setState((p) => ({ ...p, error: err.message, isLoading: false })));
    },
    [hasWebSpeech, speakFallback, clearFallbackTimer]
  );

  const pause = useCallback(() => {
    if (stateRef.current.usingFallback) {
      if (hasWebSpeech) window.speechSynthesis.pause();
      setState((p) => ({ ...p, isPlaying: false }));
      return;
    }
    audioRef.current?.pause();
  }, [hasWebSpeech]);

  const resume = useCallback(() => {
    if (stateRef.current.usingFallback) {
      if (hasWebSpeech) window.speechSynthesis.resume();
      setState((p) => ({ ...p, isPlaying: true }));
      return;
    }
    audioRef.current?.play().catch(() => {});
  }, [hasWebSpeech]);

  const toggle = useCallback(() => {
    const s = stateRef.current;
    if (!s.currentLessonId) return;
    if (s.isPlaying) pause();
    else resume();
  }, [pause, resume]);

  /** Play a specific lesson, or toggle if it's already the active one. */
  const playOrToggle = useCallback(
    (lessonId) => {
      const s = stateRef.current;
      if (s.currentLessonId === lessonId) toggle();
      else playLesson(lessonId);
    },
    [playLesson, toggle]
  );

  const seek = useCallback((time) => {
    const audio = audioRef.current;
    if (!audio || stateRef.current.usingFallback) return;
    audio.currentTime = clamp(time, 0, audio.duration || 0);
    setState((p) => ({ ...p, currentTime: audio.currentTime }));
  }, []);

  const skip = useCallback(
    (delta) => {
      const audio = audioRef.current;
      if (!audio || stateRef.current.usingFallback) return;
      seek((audio.currentTime || 0) + delta);
    },
    [seek]
  );

  const skipForward = useCallback(() => skip(SKIP_SECONDS), [skip]);
  const skipBackward = useCallback(() => skip(-SKIP_SECONDS), [skip]);

  const setPlaybackRate = useCallback((rate) => {
    const r = clamp(rate, SPEED_OPTIONS[0], SPEED_OPTIONS[SPEED_OPTIONS.length - 1]);
    if (audioRef.current) audioRef.current.playbackRate = r;
    setState((p) => ({ ...p, playbackRate: r }));
  }, []);

  const cyclePlaybackRate = useCallback(() => {
    const cur = stateRef.current.playbackRate;
    const idx = SPEED_OPTIONS.indexOf(cur);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setPlaybackRate(next);
  }, [setPlaybackRate]);

  const setVolume = useCallback((v) => {
    const vol = clamp(v, 0, 1);
    if (audioRef.current) audioRef.current.volume = stateRef.current.isMuted ? 0 : vol;
    setState((p) => ({ ...p, volume: vol }));
  }, []);

  const toggleMute = useCallback(() => {
    setState((p) => {
      const isMuted = !p.isMuted;
      if (audioRef.current) audioRef.current.volume = isMuted ? 0 : p.volume;
      return { ...p, isMuted };
    });
  }, []);

  const nextLesson = useCallback(() => {
    const { next } = getAdjacentLessons(stateRef.current.currentLessonId || '');
    if (next) playLesson(next);
  }, [playLesson]);

  const prevLesson = useCallback(() => {
    const { prev } = getAdjacentLessons(stateRef.current.currentLessonId || '');
    if (prev) playLesson(prev);
  }, [playLesson]);

  const setExpanded = useCallback((expanded) => setState((p) => ({ ...p, expanded })), []);
  const setListenMode = useCallback(
    (listenMode) => setState((p) => ({ ...p, listenMode })),
    []
  );

  // ---- Lock-screen / media-key integration -------------------------------
  useMediaSession({
    title: state.currentTitle,
    album: syllabus.title,
    isPlaying: state.isPlaying,
    onPlay: resume,
    onPause: pause,
    onSeekBackward: () => skip(-SKIP_SECONDS),
    onSeekForward: () => skip(SKIP_SECONDS),
    onPrevTrack: prevLesson,
    onNextTrack: nextLesson,
  });

  const value = useMemo(
    () => ({
      ...state,
      audioAvailable,
      hasMp3: Boolean(manifest?.lessons?.length),
      hasWebSpeech,
      audioRef,
      playLesson,
      playOrToggle,
      toggle,
      pause,
      resume,
      seek,
      skipForward,
      skipBackward,
      setPlaybackRate,
      cyclePlaybackRate,
      setVolume,
      toggleMute,
      nextLesson,
      prevLesson,
      setExpanded,
      setListenMode,
    }),
    [
      state,
      audioAvailable,
      manifest,
      hasWebSpeech,
      playLesson,
      playOrToggle,
      toggle,
      pause,
      resume,
      seek,
      skipForward,
      skipBackward,
      setPlaybackRate,
      cyclePlaybackRate,
      setVolume,
      toggleMute,
      nextLesson,
      prevLesson,
      setExpanded,
      setListenMode,
    ]
  );

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error('useAudio must be used within <AudioProvider>');
  return ctx;
}
