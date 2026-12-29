export const CONFIG = {
  VIRTUAL_WIDTH: 1280,
  VIRTUAL_HEIGHT: 720,
  MAX_DELTA_TIME: 0.05,

  STATES: {
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    GAME_OVER: 'GAME_OVER',
  },

  RHYTHM: {
    BPM: 88,
    PERFECT_WINDOW: 0.08, // seconds
    GOOD_WINDOW: 0.17,    // seconds
  },

  RACE: {
    TARGET_DISTANCE: 500, // meters
  },

  BOAT: {
    BASE_DRAG: 0.985,
    PERFECT_IMPULSE: 260,
    GOOD_IMPULSE: 165,
    MISS_PENALTY: 0.65,
    MAX_SPEED: 420,
  },

  COLORS: {
    WATER_DEEP: '#0b2d48',
    WATER_MID: '#0f3b5f',
    WATER_LANE: 'rgba(255, 255, 255, 0.12)',
    ACCENT_GOLD: '#fbbf24',
    ACCENT_CYAN: '#38bdf8',
    ACCENT_GREEN: '#4ade80',
    ACCENT_RED: '#f87171',
    TEXT_PRIMARY: '#f8fafc',
    TEXT_MUTED: '#94a3b8',
  },
};
