/**
 * Obstacles - Renders obstacle pairs (top and bottom pillars)
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ObstaclePair } from '../engine/GameEngine';
import { COLORS, SCREEN } from '../constants/theme';

interface ObstaclesProps {
  obstacles: ObstaclePair[];
}

export const Obstacles: React.FC<ObstaclesProps> = ({ obstacles }) => {
  return (
    <View style={styles.container} pointerEvents="none">
      {obstacles.map((obs) => (
        <React.Fragment key={obs.id}>
          {/* Top obstacle */}
          <View
            style={[
              styles.obstacle,
              styles.topObstacle,
              {
                left: obs.x,
                width: obs.width,
                height: obs.topHeight,
                top: 0,
              },
            ]}
          >
            {/* Neon edge glow - bottom of top obstacle */}
            <View style={[styles.edgeGlow, styles.edgeBottom, { backgroundColor: COLORS.cosmicPurple }]} />
          </View>

          {/* Bottom obstacle */}
          <View
            style={[
              styles.obstacle,
              styles.bottomObstacle,
              {
                left: obs.x,
                width: obs.width,
                top: obs.bottomY,
                height: SCREEN.height - obs.bottomY,
              },
            ]}
          >
            {/* Neon edge glow - top of bottom obstacle */}
            <View style={[styles.edgeGlow, styles.edgeTop, { backgroundColor: COLORS.neonBlue }]} />
          </View>
        </React.Fragment>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
  },
  obstacle: {
    position: 'absolute',
    borderRadius: 6,
    overflow: 'hidden',
  },
  topObstacle: {
    backgroundColor: 'rgba(139, 92, 246, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.5)',
    borderTopWidth: 0,
  },
  bottomObstacle: {
    backgroundColor: 'rgba(0, 212, 255, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(0, 212, 255, 0.45)',
    borderBottomWidth: 0,
  },
  edgeGlow: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 5,
  },
  edgeBottom: {
    bottom: 0,
    shadowColor: COLORS.cosmicPurple,
  },
  edgeTop: {
    top: 0,
    shadowColor: COLORS.neonBlue,
  },
});
