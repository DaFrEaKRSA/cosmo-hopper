/**
 * Cosmo Hopper - Core Game Engine
 * 
 * Pure logic engine that manages physics, obstacles, scoring, and collision.
 * Runs at 60fps via requestAnimationFrame. No React dependencies in core logic.
 */

import { PHYSICS, OBSTACLES, SHIP, SCREEN, DIFFICULTY } from '../constants/theme';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface Vec2 {
  x: number;
  y: number;
}

export interface ShipState {
  x: number;
  y: number;
  velocity: number;
  rotation: number;  // degrees
  width: number;
  height: number;
}

export interface ObstaclePair {
  id: number;
  x: number;
  gapY: number;      // center of gap
  gapSize: number;
  width: number;
  scored: boolean;
  topHeight: number;
  bottomY: number;
}

export interface GameState {
  ship: ShipState;
  obstacles: ObstaclePair[];
  score: number;
  bestScore: number;
  isRunning: boolean;
  isReady: boolean;    // waiting for first tap
  isDead: boolean;
  isPaused: boolean;
  frameCount: number;
  obstacleIdCounter: number;
  lastObstacleSpawnFrame: number;
  currentSpeed: number;
  currentGapSize: number;
  nearMiss: boolean;
  stars: Star[];
}

export interface Star {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
}

// ─── Engine ──────────────────────────────────────────────────────────────────

export function createInitialState(bestScore: number = 0): GameState {
  return {
    ship: {
      x: SCREEN.width * 0.25,
      y: SCREEN.height * 0.45,
      velocity: 0,
      rotation: 0,
      width: SHIP.width,
      height: SHIP.height,
    },
    obstacles: [],
    score: 0,
    bestScore,
    isRunning: false,
    isReady: true,
    isDead: false,
    isPaused: false,
    frameCount: 0,
    obstacleIdCounter: 0,
    lastObstacleSpawnFrame: -999,
    currentSpeed: OBSTACLES.baseSpeed,
    currentGapSize: OBSTACLES.gapSize,
    nearMiss: false,
    stars: generateStars(50),
  };
}

function generateStars(count: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * SCREEN.width,
      y: Math.random() * SCREEN.height,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.5 + 0.2,
      opacity: Math.random() * 0.6 + 0.2,
    });
  }
  return stars;
}

export function handleTap(state: GameState): GameState {
  if (state.isDead) return state;

  if (state.isReady && !state.isRunning) {
    // First tap starts the game
    return {
      ...state,
      isReady: false,
      isRunning: true,
      ship: {
        ...state.ship,
        velocity: PHYSICS.tapImpulse,
      },
    };
  }

  if (state.isRunning && !state.isPaused) {
    return {
      ...state,
      ship: {
        ...state.ship,
        velocity: PHYSICS.tapImpulse,
      },
    };
  }

  return state;
}

export function updateFrame(state: GameState): GameState {
  if (!state.isRunning || state.isPaused || state.isDead) {
    // Still update stars for ambient animation
    return {
      ...state,
      stars: updateStars(state.stars),
    };
  }

  const frameCount = state.frameCount + 1;

  // ─── Update ship physics ───
  let velocity = state.ship.velocity + PHYSICS.gravity;
  if (velocity > PHYSICS.terminalVelocity) {
    velocity = PHYSICS.terminalVelocity;
  }
  const newY = state.ship.y + velocity;

  // ─── Ship rotation (tilt based on velocity) ───
  const targetRotation = velocity < 0
    ? PHYSICS.shipTiltUp
    : Math.max(PHYSICS.shipTiltDown, PHYSICS.shipTiltDown * (velocity / PHYSICS.terminalVelocity));
  const rotation = state.ship.rotation + (targetRotation - state.ship.rotation) * PHYSICS.tiltSpeed;

  const ship: ShipState = {
    ...state.ship,
    y: newY,
    velocity,
    rotation,
  };

  // ─── Difficulty scaling ───
  const score = state.score;
  let speedBonus = 0;
  let gapReduction = 0;

  if (score <= DIFFICULTY.easyEnd) {
    speedBonus = score * 0.03;
    gapReduction = 0;
  } else if (score <= DIFFICULTY.mediumEnd) {
    speedBonus = DIFFICULTY.easyEnd * 0.03 + (score - DIFFICULTY.easyEnd) * OBSTACLES.speedIncrement;
    gapReduction = (score - DIFFICULTY.easyEnd) * OBSTACLES.gapShrinkRate;
  } else {
    speedBonus = DIFFICULTY.easyEnd * 0.03 + 
                 (DIFFICULTY.mediumEnd - DIFFICULTY.easyEnd) * OBSTACLES.speedIncrement +
                 (score - DIFFICULTY.mediumEnd) * 0.02;
    gapReduction = (DIFFICULTY.mediumEnd - DIFFICULTY.easyEnd) * OBSTACLES.gapShrinkRate +
                   (score - DIFFICULTY.mediumEnd) * 0.8;
  }

  const currentSpeed = Math.min(OBSTACLES.baseSpeed + speedBonus, OBSTACLES.maxSpeed);
  const currentGapSize = Math.max(OBSTACLES.gapSize - gapReduction, OBSTACLES.gapSizeMin);

  // ─── Move obstacles ───
  let obstacles = state.obstacles.map(obs => ({
    ...obs,
    x: obs.x - currentSpeed,
  }));

  // ─── Remove off-screen obstacles ───
  obstacles = obstacles.filter(obs => obs.x + obs.width > -50);

  // ─── Spawn new obstacles ───
  let obstacleIdCounter = state.obstacleIdCounter;
  const spawnFrameInterval = Math.max(
    OBSTACLES.minSpawnInterval / 16.67,
    OBSTACLES.spawnInterval / 16.67 - score * 0.3
  );

  if (frameCount - state.lastObstacleSpawnFrame >= spawnFrameInterval) {
    const gapY = OBSTACLES.minGapY + Math.random() * (SCREEN.height - 2 * OBSTACLES.minGapY - currentGapSize) + currentGapSize / 2;
    const newObs: ObstaclePair = {
      id: obstacleIdCounter++,
      x: SCREEN.width + 20,
      gapY,
      gapSize: currentGapSize,
      width: OBSTACLES.width,
      scored: false,
      topHeight: gapY - currentGapSize / 2,
      bottomY: gapY + currentGapSize / 2,
    };
    obstacles = [...obstacles, newObs];

    return updateScoreAndCollision({
      ...state,
      ship,
      obstacles,
      frameCount,
      obstacleIdCounter,
      lastObstacleSpawnFrame: frameCount,
      currentSpeed,
      currentGapSize,
      stars: updateStars(state.stars),
    });
  }

  return updateScoreAndCollision({
    ...state,
    ship,
    obstacles,
    frameCount,
    currentSpeed,
    currentGapSize,
    stars: updateStars(state.stars),
  });
}

function updateStars(stars: Star[]): Star[] {
  return stars.map(star => {
    let x = star.x - star.speed;
    if (x < -5) {
      x = SCREEN.width + 5;
    }
    return { ...star, x };
  });
}

function updateScoreAndCollision(state: GameState): GameState {
  const { ship, obstacles } = state;
  let score = state.score;
  let bestScore = state.bestScore;
  let nearMiss = false;

  // ─── Boundary check ───
  if (ship.y < -ship.height || ship.y > SCREEN.height + 10) {
    return {
      ...state,
      isDead: true,
      isRunning: false,
      bestScore: Math.max(score, bestScore),
    };
  }

  // ─── Obstacle collision and scoring ───
  const updatedObstacles = obstacles.map(obs => {
    // Scoring: ship passed the obstacle
    if (!obs.scored && obs.x + obs.width < ship.x) {
      score += 1;
      return { ...obs, scored: true };
    }
    return obs;
  });

  // ─── Collision detection (AABB with padding) ───
  const pad = SHIP.hitboxPadding;
  const shipLeft = ship.x - ship.width / 2 + pad;
  const shipRight = ship.x + ship.width / 2 - pad;
  const shipTop = ship.y - ship.height / 2 + pad;
  const shipBottom = ship.y + ship.height / 2 - pad;

  for (const obs of updatedObstacles) {
    const obsLeft = obs.x;
    const obsRight = obs.x + obs.width;

    // Check horizontal overlap
    if (shipRight > obsLeft && shipLeft < obsRight) {
      // Check top obstacle collision
      if (shipTop < obs.topHeight) {
        return {
          ...state,
          obstacles: updatedObstacles,
          score,
          isDead: true,
          isRunning: false,
          bestScore: Math.max(score, bestScore),
        };
      }
      // Check bottom obstacle collision
      if (shipBottom > obs.bottomY) {
        return {
          ...state,
          obstacles: updatedObstacles,
          score,
          isDead: true,
          isRunning: false,
          bestScore: Math.max(score, bestScore),
        };
      }

      // Near miss detection (within 15px of gap edge)
      const nearMissThreshold = 15;
      if (shipTop < obs.topHeight + nearMissThreshold || shipBottom > obs.bottomY - nearMissThreshold) {
        nearMiss = true;
      }
    }
  }

  bestScore = Math.max(score, bestScore);

  return {
    ...state,
    obstacles: updatedObstacles,
    score,
    bestScore,
    nearMiss,
  };
}

export function resetGame(bestScore: number): GameState {
  return createInitialState(bestScore);
}
