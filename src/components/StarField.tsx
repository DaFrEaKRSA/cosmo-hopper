/**
 * StarField - Ambient animated star background
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, SCREEN } from '../constants/theme';
import { Star } from '../engine/GameEngine';

interface StarFieldProps {
  stars: Star[];
}

export const StarField: React.FC<StarFieldProps> = ({ stars }) => {
  return (
    <View style={styles.container} pointerEvents="none">
      {stars.map((star, i) => (
        <View
          key={i}
          style={[
            styles.star,
            {
              left: star.x,
              top: star.y,
              width: star.size,
              height: star.size,
              borderRadius: star.size / 2,
              opacity: star.opacity,
              backgroundColor: i % 3 === 0 ? COLORS.neonBlue : i % 3 === 1 ? COLORS.cosmicPurple : '#FFFFFF',
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  star: {
    position: 'absolute',
  },
});
