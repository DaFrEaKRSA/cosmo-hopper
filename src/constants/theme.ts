import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Reference resolution
export const REF_WIDTH = 1080;
export const REF_HEIGHT = 1920;

// Scale factors
export const SCALE_X = SCREEN_WIDTH / (REF_WIDTH / 3); // 360 logical px
export const SCALE_Y = SCREEN_HEIGHT / (REF_HEIGHT / 3); // 640 logical px

export const SCREEN = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
};

// Colors - Neon Arcade Space Theme
export const COLORS = {
  // Primary
  bgDeep: '#0A0A1A',
  bgDark: '#0D0D2B',
  neonBlue: '#00D4FF',
  cosmicPurple: '#8B5CF6',
  accentPink: '#FF2D78',

  // Secondary
  glowCyan: '#00FFE5',
  warningRed: '#FF4444',
  successGreen: '#00FF88',
  gold: '#FFD700',

  // Neutral
  darkPanel: '#1A1A3E',
  darkPanelAlpha: 'rgba(26, 26, 62, 0.85)',
  lightText: '#FFFFFF',
  mutedText: '#8888AA',
  dimText: '#555577',

  // Gradients
  buttonGradientStart: '#00D4FF',
  buttonGradientEnd: '#8B5CF6',
  bgGradientStart: '#0A0A1A',
  bgGradientMid: '#0D0D2B',
  bgGradientEnd: '#1A0A2E',

  // Obstacles
  obstacleTop: '#8B5CF6',
  obstacleBottom: '#00D4FF',
  obstacleGlow: 'rgba(139, 92, 246, 0.4)',

  // Overlays
  overlayDark: 'rgba(10, 10, 26, 0.80)',
  overlayLight: 'rgba(10, 10, 26, 0.60)',
};

// Typography — Fredoka font family (loaded via expo-font in App.tsx)
export const FONTS = {
  title: 'Fredoka-Bold',
  body: 'Fredoka-Regular',
  score: 'Fredoka-Bold',
  semiBold: 'Fredoka-SemiBold',
};

// Animation durations (ms)
export const ANIM = {
  buttonHover: 120,
  buttonPress: 60,
  buttonRelease: 100,
  scorePop: 180,
  menuIntro: 300,
  menuOutro: 220,
  toastFade: 600,
  skinPulse: 1200,
  nearMissFlash: 100,
  deathHitStop: 50,
  deathBurst: 350,
};

// Game physics tuning
export const PHYSICS = {
  gravity: 0.6,             // pixels per frame^2 (at 60fps)
  tapImpulse: -9.5,         // upward velocity on tap
  terminalVelocity: 12,     // max fall speed
  shipTiltUp: 20,           // degrees
  shipTiltDown: -65,        // degrees
  tiltSpeed: 0.15,          // interpolation factor
};

// Obstacle tuning
export const OBSTACLES = {
  baseSpeed: 3.0,           // pixels per frame
  speedIncrement: 0.05,     // per score point
  maxSpeed: 5.5,
  spawnInterval: 1800,      // ms between spawns
  minSpawnInterval: 1200,
  gapSize: 160,             // gap between top and bottom
  gapSizeMin: 120,
  gapShrinkRate: 1.5,       // pixels per score point
  width: 70,
  minGapY: 120,             // minimum distance from screen edges
};

// Difficulty ramp
export const DIFFICULTY = {
  easyEnd: 5,
  mediumEnd: 15,
  // Beyond 15 = hard, slow ramp to cap
};

// Ship dimensions
export const SHIP = {
  width: 44,
  height: 32,
  hitboxPadding: 4,         // forgiving hitbox
};

// Layout
export const LAYOUT = {
  hudPadding: 16,
  menuButtonWidth: 220,
  menuButtonHeight: 54,
  menuButtonRadius: 27,
  cardWidth: 100,
  cardHeight: 140,
  skinsPerRow: 3,
};

export const VERSION = '1.0.0';
