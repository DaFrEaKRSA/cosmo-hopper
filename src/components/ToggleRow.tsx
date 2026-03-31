/**
 * ToggleRow - Settings toggle row with label and switch
 */

import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../constants/theme';

interface ToggleRowProps {
  label: string;
  value: boolean;
  onToggle: (val: boolean) => void;
  icon?: string;
}

export const ToggleRow: React.FC<ToggleRowProps> = ({ label, value, onToggle, icon }) => {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>
        {icon ? `${icon}  ` : ''}{label}
      </Text>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: COLORS.dimText, true: COLORS.cosmicPurple }}
        thumbColor={value ? COLORS.neonBlue : COLORS.mutedText}
        ios_backgroundColor={COLORS.dimText}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(136, 136, 170, 0.15)',
  },
  label: {
    color: COLORS.lightText,
    fontSize: 16,
    fontWeight: '600',
    fontFamily: FONTS.semiBold,
  },
});
