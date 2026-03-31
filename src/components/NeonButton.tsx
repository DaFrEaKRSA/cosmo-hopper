/**
 * NeonButton - Reusable gradient button with glow effect
 */

import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { COLORS, ANIM, LAYOUT, FONTS } from '../constants/theme';

interface NeonButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'large' | 'medium' | 'small';
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: string;
}

export const NeonButton: React.FC<NeonButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  style,
  textStyle,
  icon,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.timing(scaleAnim, {
      toValue: 0.95,
      duration: ANIM.buttonPress,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.timing(scaleAnim, {
      toValue: 1,
      duration: ANIM.buttonRelease,
      useNativeDriver: true,
    }).start();
  };

  const getButtonStyle = (): ViewStyle => {
    const base: ViewStyle = {
      borderRadius: LAYOUT.menuButtonRadius,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    };

    switch (size) {
      case 'large':
        return { ...base, width: LAYOUT.menuButtonWidth + 30, height: LAYOUT.menuButtonHeight + 8, paddingHorizontal: 32 };
      case 'small':
        return { ...base, width: LAYOUT.menuButtonWidth - 60, height: LAYOUT.menuButtonHeight - 12, paddingHorizontal: 16 };
      default:
        return { ...base, width: LAYOUT.menuButtonWidth, height: LAYOUT.menuButtonHeight, paddingHorizontal: 24 };
    }
  };

  const getColors = () => {
    switch (variant) {
      case 'secondary':
        return { bg: COLORS.darkPanel, border: COLORS.cosmicPurple, text: COLORS.lightText, glow: COLORS.cosmicPurple };
      case 'danger':
        return { bg: 'rgba(255, 68, 68, 0.15)', border: COLORS.warningRed, text: COLORS.warningRed, glow: COLORS.warningRed };
      case 'ghost':
        return { bg: 'transparent', border: COLORS.mutedText, text: COLORS.mutedText, glow: 'transparent' };
      default:
        return { bg: COLORS.neonBlue, border: COLORS.neonBlue, text: COLORS.lightText, glow: COLORS.neonBlue };
    }
  };

  const colors = getColors();

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.8}
        style={[
          getButtonStyle(),
          {
            backgroundColor: colors.bg,
            borderWidth: 1.5,
            borderColor: colors.border,
            opacity: disabled ? 0.4 : 1,
            shadowColor: colors.glow,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.6,
            shadowRadius: 12,
            elevation: 8,
          },
          style,
        ]}
      >
        <Text
          style={[
            styles.text,
            { color: colors.text },
            size === 'large' && styles.textLarge,
            size === 'small' && styles.textSmall,
            textStyle,
          ]}
        >
          {icon ? `${icon}  ${title}` : title}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 17,
    fontWeight: '700',
    fontFamily: FONTS.semiBold,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  textLarge: {
    fontSize: 20,
  },
  textSmall: {
    fontSize: 14,
  },
});
