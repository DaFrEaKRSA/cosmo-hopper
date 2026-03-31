/**
 * MainMenuScreen - Title screen with Play, Skins, Settings buttons
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from 'react-native';
import { COLORS, ANIM, SCREEN, VERSION, FONTS } from '../constants/theme';
import { NeonButton } from '../components/NeonButton';
import { StarField } from '../components/StarField';
import { Star } from '../engine/GameEngine';

interface MainMenuScreenProps {
  onPlay: () => void;
  onSkins: () => void;
  onSettings: () => void;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
  stars: Star[];
  bestScore: number;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  onPlay,
  onSkins,
  onSettings,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
  stars,
  bestScore,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const titleScale = useRef(new Animated.Value(0.8)).current;
  const titleGlow = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: ANIM.menuIntro,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: ANIM.menuIntro,
        useNativeDriver: true,
      }),
      Animated.spring(titleScale, {
        toValue: 1,
        friction: 4,
        tension: 60,
        useNativeDriver: true,
      }),
    ]).start();

    // Title glow pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(titleGlow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(titleGlow, {
          toValue: 0.5,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.container}>
      <StarField stars={stars} />

      {/* Sound/Music toggles - top right */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onToggleSound} style={styles.iconButton}>
          <Text style={styles.iconText}>{soundEnabled ? '🔊' : '🔇'}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onToggleMusic} style={styles.iconButton}>
          <Text style={styles.iconText}>{musicEnabled ? '🎵' : '🎵'}</Text>
          {!musicEnabled && <View style={styles.strikethrough} />}
        </TouchableOpacity>
      </View>

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Title */}
        <Animated.View style={[styles.titleContainer, { transform: [{ scale: titleScale }] }]}>
          <Animated.Text style={[styles.titleTop, { opacity: titleGlow }]}>
            COSMO
          </Animated.Text>
          <Text style={styles.titleBottom}>HOPPER</Text>
          <View style={styles.titleUnderline} />
        </Animated.View>

        {/* Best Score */}
        {bestScore > 0 && (
          <View style={styles.bestScoreContainer}>
            <Text style={styles.bestScoreLabel}>BEST</Text>
            <Text style={styles.bestScoreValue}>{bestScore}</Text>
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttons}>
          <NeonButton title="PLAY" onPress={onPlay} variant="primary" size="large" icon="▶" />
          <View style={styles.buttonSpacer} />
          <NeonButton title="SKINS" onPress={onSkins} variant="secondary" size="medium" icon="🎨" />
          <View style={styles.buttonSpacer} />
          <NeonButton title="SETTINGS" onPress={onSettings} variant="ghost" size="medium" icon="⚙" />
        </View>
      </Animated.View>

      {/* Version */}
      <Text style={styles.version}>v{VERSION}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
  },
  topBar: {
    position: 'absolute',
    top: 50,
    right: 16,
    flexDirection: 'row',
    gap: 8,
    zIndex: 20,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.darkPanelAlpha,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(136, 136, 170, 0.2)',
  },
  iconText: {
    fontSize: 20,
  },
  strikethrough: {
    position: 'absolute',
    width: 28,
    height: 2,
    backgroundColor: COLORS.warningRed,
    transform: [{ rotate: '-45deg' }],
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  titleTop: {
    fontSize: 52,
    fontWeight: '900',
    fontFamily: FONTS.title,
    color: COLORS.neonBlue,
    letterSpacing: 8,
    textShadowColor: COLORS.neonBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  titleBottom: {
    fontSize: 42,
    fontWeight: '800',
    fontFamily: FONTS.title,
    color: COLORS.cosmicPurple,
    letterSpacing: 12,
    marginTop: -8,
    textShadowColor: COLORS.cosmicPurple,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  titleUnderline: {
    width: 120,
    height: 2,
    backgroundColor: COLORS.accentPink,
    marginTop: 8,
    borderRadius: 1,
    shadowColor: COLORS.accentPink,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 5,
  },
  bestScoreContainer: {
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: COLORS.darkPanelAlpha,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  bestScoreLabel: {
    fontSize: 11,
    fontWeight: '700',
    fontFamily: FONTS.semiBold,
    color: COLORS.gold,
    letterSpacing: 3,
  },
  bestScoreValue: {
    fontSize: 28,
    fontWeight: '900',
    fontFamily: FONTS.title,
    color: COLORS.gold,
    textShadowColor: COLORS.gold,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  buttons: {
    alignItems: 'center',
  },
  buttonSpacer: {
    height: 14,
  },
  version: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    color: COLORS.dimText,
    fontSize: 11,
    fontFamily: FONTS.body,
    letterSpacing: 1,
  },
});
