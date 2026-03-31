/**
 * Ship - Renders the player's spaceship using sprite images
 *
 * Uses pre-generated PNG sprites for each skin. Falls back to colored
 * rectangle if the image fails to load.
 */

import React from 'react';
import { View, Image, StyleSheet, ImageSourcePropType } from 'react-native';
import { ShipState } from '../engine/GameEngine';
import { SkinData } from '../constants/skins';

// ─── Sprite map ──────────────────────────────────────────────────────────────

const SHIP_SPRITES: Record<string, ImageSourcePropType> = {
  default: require('../assets/images/ship_default.png'),
  phantom: require('../assets/images/ship_phantom.png'),
  blaze: require('../assets/images/ship_blaze.png'),
  frost: require('../assets/images/ship_frost.png'),
  solar: require('../assets/images/ship_solar.png'),
  nebula: require('../assets/images/ship_nebula.png'),
  void: require('../assets/images/ship_void.png'),
  emerald: require('../assets/images/ship_emerald.png'),
  crimson: require('../assets/images/ship_crimson.png'),
};

// ─── Component ───────────────────────────────────────────────────────────────

interface ShipProps {
  ship: ShipState;
  skin: SkinData;
  isDead: boolean;
}

export const Ship: React.FC<ShipProps> = ({ ship, skin, isDead }) => {
  const sprite = SHIP_SPRITES[skin.id];

  return (
    <View
      style={[
        styles.container,
        {
          left: ship.x - ship.width / 2,
          top: ship.y - ship.height / 2,
          width: ship.width,
          height: ship.height,
          transform: [{ rotate: `${-ship.rotation}deg` }],
          opacity: isDead ? 0.5 : 1,
        },
      ]}
    >
      {/* Glow halo behind ship */}
      <View
        style={[
          styles.glow,
          {
            backgroundColor: skin.glowColor,
            shadowColor: skin.glowColor,
          },
        ]}
      />

      {/* Ship sprite */}
      {sprite ? (
        <Image
          source={sprite}
          style={styles.sprite}
          resizeMode="contain"
        />
      ) : (
        /* Fallback: colored rectangle if sprite missing */
        <View
          style={[
            styles.fallbackBody,
            {
              backgroundColor: skin.color,
              borderColor: skin.accentColor,
            },
          ]}
        >
          <View style={[styles.cockpit, { backgroundColor: skin.accentColor }]} />
          <View style={[styles.trail, { backgroundColor: skin.glowColor }]} />
        </View>
      )}
    </View>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 10,
  },
  glow: {
    position: 'absolute',
    width: '140%',
    height: '140%',
    left: '-20%',
    top: '-20%',
    borderRadius: 24,
    opacity: 0.25,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 18,
    elevation: 12,
  },
  sprite: {
    width: '100%',
    height: '100%',
  },
  fallbackBody: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  cockpit: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    right: 6,
    top: '50%',
    marginTop: -4,
    opacity: 0.9,
  },
  trail: {
    position: 'absolute',
    left: -6,
    top: '50%',
    marginTop: -3,
    width: 12,
    height: 6,
    borderRadius: 3,
    opacity: 0.7,
  },
});
