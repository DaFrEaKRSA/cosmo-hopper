/**
 * useGameLoop - Custom hook that drives the game engine at ~60fps
 * Uses requestAnimationFrame for smooth frame updates
 */

import { useRef, useCallback, useEffect, useState } from 'react';
import {
  GameState,
  createInitialState,
  handleTap,
  updateFrame,
  resetGame,
} from '../engine/GameEngine';

export interface GameLoopControls {
  state: GameState;
  onTap: () => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onReset: (bestScore: number) => void;
  setBestScore: (score: number) => void;
}

export function useGameLoop(initialBestScore: number = 0): GameLoopControls {
  const [state, setState] = useState<GameState>(() => createInitialState(initialBestScore));
  const stateRef = useRef<GameState>(state);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const accumulatorRef = useRef<number>(0);

  const FRAME_TIME = 1000 / 60; // 16.67ms target

  // Keep ref in sync
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Game loop
  const tick = useCallback((timestamp: number) => {
    if (!lastTimeRef.current) {
      lastTimeRef.current = timestamp;
    }

    const delta = timestamp - lastTimeRef.current;
    lastTimeRef.current = timestamp;
    accumulatorRef.current += delta;

    // Fixed timestep updates
    let updated = false;
    while (accumulatorRef.current >= FRAME_TIME) {
      stateRef.current = updateFrame(stateRef.current);
      accumulatorRef.current -= FRAME_TIME;
      updated = true;
    }

    if (updated) {
      setState({ ...stateRef.current });
    }

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  // Start/stop loop
  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [tick]);

  const onTap = useCallback(() => {
    stateRef.current = handleTap(stateRef.current);
    setState({ ...stateRef.current });
  }, []);

  const onPause = useCallback(() => {
    stateRef.current = {
      ...stateRef.current,
      isPaused: true,
    };
    setState({ ...stateRef.current });
  }, []);

  const onResume = useCallback(() => {
    stateRef.current = {
      ...stateRef.current,
      isPaused: false,
    };
    lastTimeRef.current = 0;
    accumulatorRef.current = 0;
    setState({ ...stateRef.current });
  }, []);

  const onRestart = useCallback(() => {
    stateRef.current = resetGame(stateRef.current.bestScore);
    lastTimeRef.current = 0;
    accumulatorRef.current = 0;
    setState({ ...stateRef.current });
  }, []);

  const onReset = useCallback((bestScore: number) => {
    stateRef.current = resetGame(bestScore);
    lastTimeRef.current = 0;
    accumulatorRef.current = 0;
    setState({ ...stateRef.current });
  }, []);

  const setBestScore = useCallback((score: number) => {
    stateRef.current = {
      ...stateRef.current,
      bestScore: score,
    };
    setState({ ...stateRef.current });
  }, []);

  return { state, onTap, onPause, onResume, onRestart, onReset, setBestScore };
}
