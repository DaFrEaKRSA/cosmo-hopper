/**
 * SettingsScreen - Sound, Music, Vibration, Haptics toggles + Reset Progress
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Alert,
  ScrollView,
} from 'react-native';
import { COLORS, ANIM, SCREEN, FONTS } from '../constants/theme';
import { NeonButton } from '../components/NeonButton';
import { ToggleRow } from '../components/ToggleRow';
import { StarField } from '../components/StarField';
import { Star } from '../engine/GameEngine';

export interface SettingsData {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  hapticsEnabled: boolean;
}

interface SettingsScreenProps {
  settings: SettingsData;
  onToggle: (key: keyof SettingsData) => void;
  onResetProgress: () => void;
  onBack: () => void;
  stars: Star[];
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onToggle,
  onResetProgress,
  onBack,
  stars,
}) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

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

  const handleReset = () => {
    Alert.alert(
      'Reset Progress',
      'This will erase all your scores, skins, and settings. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: onResetProgress },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StarField stars={stars} />

      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        {/* Header */}
        <View style={styles.header}>
          <NeonButton title="←" onPress={onBack} variant="ghost" size="small" />
          <Text style={styles.title}>SETTINGS</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Settings card */}
        <View style={styles.card}>
          <ToggleRow
            label="Sound Effects"
            value={settings.soundEnabled}
            onToggle={() => onToggle('soundEnabled')}
            icon="🔊"
          />
          <ToggleRow
            label="Music"
            value={settings.musicEnabled}
            onToggle={() => onToggle('musicEnabled')}
            icon="🎵"
          />
          <ToggleRow
            label="Vibration"
            value={settings.vibrationEnabled}
            onToggle={() => onToggle('vibrationEnabled')}
            icon="📳"
          />
          <ToggleRow
            label="Haptics"
            value={settings.hapticsEnabled}
            onToggle={() => onToggle('hapticsEnabled')}
            icon="✋"
          />
        </View>

        {/* Reset */}
        <View style={styles.resetSection}>
          <NeonButton
            title="RESET PROGRESS"
            onPress={handleReset}
            variant="danger"
            size="medium"
            icon="⚠"
          />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
  },
  content: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    fontFamily: FONTS.title,
    color: COLORS.neonBlue,
    letterSpacing: 4,
    textShadowColor: COLORS.neonBlue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  card: {
    marginHorizontal: 20,
    backgroundColor: COLORS.darkPanelAlpha,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(136, 136, 170, 0.15)',
    overflow: 'hidden',
  },
  resetSection: {
    alignItems: 'center',
    marginTop: 40,
  },
});
