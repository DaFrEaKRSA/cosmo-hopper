/**
 * GameOverScreen - Death overlay with score, best, retry, menu, revive
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { COLORS, ANIM, FONTS } from '../constants/theme';
import { NeonButton } from '../components/NeonButton';

interface GameOverScreenProps {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  onRetry: () => void;
  onMenu: () => void;
  onRevive: () => void;
  reviveAvailable: boolean;
}

export const GameOverScreen: React.FC<GameOverScreenProps> = ({
  score,
  bestScore,
  isNewBest,
  onRetry,
  onMenu,
  onRevive,
  reviveAvailable,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(60)).current;
  const scoreScale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    // Hit-stop delay then animate in
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: ANIM.deathBurst,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: ANIM.deathBurst,
          useNativeDriver: true,
        }),
        Animated.spring(scoreScale, {
          toValue: 1,
          friction: 4,
          tension: 50,
          useNativeDriver: true,
        }),
      ]).start();
    }, ANIM.deathHitStop);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View
      style={[
        styles.overlay,
        { opacity: fadeAnim },
      ]}
    >
      <Animated.View
        style={[
          styles.card,
          { transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* Title */}
        <Text style={styles.title}>GAME OVER</Text>

        {/* Score display */}
        <Animated.View style={[styles.scoreContainer, { transform: [{ scale: scoreScale }] }]}>
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </Animated.View>

        {/* Best score */}
        <View style={styles.bestContainer}>
          <Text style={styles.bestLabel}>BEST</Text>
          <Text style={styles.bestValue}>{bestScore}</Text>
          {isNewBest && (
            <Text style={styles.newBestBadge}>NEW!</Text>
          )}
        </View>

        {/* Buttons */}
        <View style={styles.buttons}>
          <NeonButton
            title="RETRY"
            onPress={onRetry}
            variant="primary"
            size="large"
            icon="🔄"
          />
          <View style={styles.spacer} />

          {reviveAvailable && (
            <>
              <NeonButton
                title="REVIVE"
                onPress={onRevive}
                variant="secondary"
                size="medium"
                icon="📺"
              />
              <View style={styles.spacer} />
            </>
          )}

          <NeonButton
            title="MENU"
            onPress={onMenu}
            variant="ghost"
            size="medium"
            icon="🏠"
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlayDark,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  card: {
    backgroundColor: COLORS.darkPanel,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '82%',
    maxWidth: 340,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    shadowColor: COLORS.cosmicPurple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 15,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    fontFamily: FONTS.title,
    color: COLORS.warningRed,
    letterSpacing: 4,
    marginBottom: 24,
    textShadowColor: COLORS.warningRed,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  scoreContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: FONTS.semiBold,
    color: COLORS.mutedText,
    letterSpacing: 3,
  },
  scoreValue: {
    fontSize: 52,
    fontWeight: '900',
    fontFamily: FONTS.score,
    color: COLORS.lightText,
    textShadowColor: COLORS.neonBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  bestContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 28,
    gap: 8,
  },
  bestLabel: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: FONTS.semiBold,
    color: COLORS.gold,
    letterSpacing: 2,
  },
  bestValue: {
    fontSize: 22,
    fontWeight: '800',
    fontFamily: FONTS.title,
    color: COLORS.gold,
  },
  newBestBadge: {
    fontSize: 11,
    fontWeight: '800',
    fontFamily: FONTS.title,
    color: COLORS.accentPink,
    backgroundColor: 'rgba(255, 45, 120, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
    letterSpacing: 1,
  },
  buttons: {
    alignItems: 'center',
    width: '100%',
  },
  spacer: {
    height: 12,
  },
});
