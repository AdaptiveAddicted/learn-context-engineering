// ============================================================================
// App-wide constants.
// ============================================================================

export const STORAGE_KEYS = {
  progress: 'syllabus-progress',
  audio: 'syllabus-audio-state',
};

// A module unlocks once the previous module is at least this complete.
export const MODULE_UNLOCK_THRESHOLD = 0.8;

// Streak milestones that trigger a celebration flame.
export const STREAK_MILESTONES = [3, 7, 14, 30];

// Confetti palette (mirrors theme.animations.celebration.colors).
export const CONFETTI_COLORS = ['#6366f1', '#22d3ee', '#34d399', '#818cf8'];

// Playback speeds offered by the audio player (theme.audio.speedOptions).
export const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

export const SKIP_SECONDS = 15;
