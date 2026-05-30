import { useEffect } from 'react';

/**
 * Wires up the Media Session API so lock-screen / hardware media keys control
 * playback. No-ops gracefully when the API is unavailable.
 */
export default function useMediaSession({
  title,
  album,
  isPlaying,
  onPlay,
  onPause,
  onSeekBackward,
  onSeekForward,
  onPrevTrack,
  onNextTrack,
}) {
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return undefined;

    try {
      // eslint-disable-next-line no-undef
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title || 'Syllabus Tutorial',
        artist: 'Syllabus',
        album: album || 'Interactive Tutorial',
      });
    } catch {
      /* MediaMetadata may be unavailable */
    }

    try {
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
    } catch {
      /* ignore */
    }

    const handlers = {
      play: onPlay,
      pause: onPause,
      seekbackward: () => onSeekBackward?.(15),
      seekforward: () => onSeekForward?.(15),
      previoustrack: onPrevTrack,
      nexttrack: onNextTrack,
    };

    for (const [action, handler] of Object.entries(handlers)) {
      try {
        navigator.mediaSession.setActionHandler(action, handler || null);
      } catch {
        /* unsupported action */
      }
    }

    return () => {
      for (const action of Object.keys(handlers)) {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          /* ignore */
        }
      }
    };
  }, [title, album, isPlaying, onPlay, onPause, onSeekBackward, onSeekForward, onPrevTrack, onNextTrack]);
}
