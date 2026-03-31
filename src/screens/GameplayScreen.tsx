/**
 * GameplayScreen - Main game canvas with ship, obstacles, HUD, and overlays
 */

import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableWithoutFeedback,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { COLORS, SCREEN, ANIM, FONTS } from '../constants/theme';
import { GameState } from '../engine/GameEngine';
import { SkinData } from '../constants/skins';
import { StarField } from '../components/StarField';
import { Ship } from '../components/Ship';
import { Obstacles } from '../components/Obstacles';

interface GameplayScreenProps {
  state: GameState;
  skin: SkinData;
  onTap: () => void;
  onPause: () => void;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  state,
  skin,
  onTap,
  onPause,
}) => {
  const scoreScale = useRef(new Animated.Value(1)).current;
  const prevScore = useRef(state.score);
  const nearMissOpacity = useRef(new Animated.Value(0)).current;

  // Score pop animation
  useEffect(() => {
    if (state.score > prevScore.current) {
      prevScore.current = state.score;
      Animated.sequence([
        Animated.timing(scoreScale, {
          toValue: 1.3,
          duration: ANIM.scorePop / 2,
          useNativeDriver: true,
        }),
        Animated.timing(scoreScale, {
          toValue: 1,
          duration: ANIM.scorePop / 2,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [state.score]);

  // Near miss flash
  useEffect(() => {
    if (state.nearMiss) {
      Animated.sequence([
        Animated.timing(nearMissOpacity, {
          toValue: 0.3,
          duration: ANIM.nearMissFlash / 2,
          useNativeDriver: true,
        }),
        Animated.timing(nearMissOpacity, {
          toValue: 0,
          duration: ANIM.nearMissFlash / 2,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [state.nearMiss, state.frameCount]);

  return (
    <TouchableWithoutFeedback onPress={onTap}>
      <View style={styles.container}>
        {/* Background */}
        <StarField stars={state.stars} />

        {/* Obstacles */}
        <Obstacles obstacles={state.obstacles} />

        {/* Ship */}
        <Ship ship={state.ship} skin={skin} isDead={state.isDead} />

        {/* Near miss flash overlay */}
        <Animated.View
          style={[
            styles.nearMissFlash,
            { opacity: nearMissOpacity },
          ]}
          pointerEvents="none"
        />

        {/* HUD */}
        <View style={styles.hud} pointerEvents="box-none">
          {/* Score - top center */}
          <Animated.Text
            style={[
              styles.score,
              { transform: [{ scale: scoreScale }] },
            ]}
          >
            {state.score}
          </Animated.Text>

          {/* Best score - below score */}
          {state.bestScore > 0 && (
            <Text style={styles.bestScore}>
              BEST: {state.bestScore}
            </Text>
          )}

          {/* Pause button - top right */}
          <TouchableOpacity
            onPress={onPause}
            style={styles.pauseButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.pauseIcon}>⏸</Text>
          </TouchableOpacity>
        </View>

        {/* Ready state overlay */}
        {state.isReady && !state.isRunning && !state.isDead && (
          <View style={styles.readyOverlay} pointerEvents="none">
            <Text style={styles.readyText}>TAP TO START</Text>
            <Text style={styles.readySubtext}>tap to fly</Text>
          </View>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
  },
  hud: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  score: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    fontSize: 56,
    fontWeight: '900',
    fontFamily: FONTS.score,
    color: COLORS.lightText,
    textShadowColor: COLORS.neonBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
    width: SCREEN.width,
    textAlign: 'center',
  },
  bestScore: {
    position: 'absolute',
    top: 120,
    alignSelf: 'center',
    fontSize: 13,
    fontWeight: '600',
    fontFamily: FONTS.semiBold,
    color: COLORS.gold,
    letterSpacing: 2,
    width: SCREEN.width,
    textAlign: 'center',
    opacity: 0.7,
  },
  pauseButton: {
    position: 'absolute',
    top: 55,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.darkPanelAlpha,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(136, 136, 170, 0.25)',
  },
  pauseIcon: {
    fontSize: 22,
  },
  readyOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 15,
  },
  readyText: {
    fontSize: 28,
    fontWeight: '800',
    fontFamily: FONTS.title,
    color: COLORS.lightText,
    letterSpacing: 4,
    textShadowColor: COLORS.neonBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  readySubtext: {
    fontSize: 14,
    fontFamily: FONTS.body,
    color: COLORS.mutedText,
    marginTop: 8,
    letterSpacing: 2,
  },
  nearMissFlash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.glowCyan,
    zIndex: 12,
  },
});
