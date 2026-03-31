/**
 * PauseMenuScreen - Overlay with Resume, Restart, Main Menu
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

interface PauseMenuScreenProps {
  onResume: () => void;
  onRestart: () => void;
  onMenu: () => void;
}

export const PauseMenuScreen: React.FC<PauseMenuScreenProps> = ({
  onResume,
  onRestart,
  onMenu,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(-30)).current;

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
    ]).start();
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
        <Text style={styles.title}>PAUSED</Text>

        <View style={styles.buttons}>
          <NeonButton
            title="RESUME"
            onPress={onResume}
            variant="primary"
            size="large"
            icon="▶"
          />
          <View style={styles.spacer} />
          <NeonButton
            title="RESTART"
            onPress={onRestart}
            variant="secondary"
            size="medium"
            icon="🔄"
          />
          <View style={styles.spacer} />
          <NeonButton
            title="MAIN MENU"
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
    width: '78%',
    maxWidth: 320,
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.25)',
    shadowColor: COLORS.neonBlue,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    fontFamily: FONTS.title,
    color: COLORS.neonBlue,
    letterSpacing: 6,
    marginBottom: 28,
    textShadowColor: COLORS.neonBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  buttons: {
    alignItems: 'center',
    width: '100%',
  },
  spacer: {
    height: 12,
  },
});
