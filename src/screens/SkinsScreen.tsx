/**
 * SkinsScreen - Grid of skin cards with lock/select/selected states
 */

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { COLORS, ANIM, SCREEN, FONTS } from '../constants/theme';
import { NeonButton } from '../components/NeonButton';
import { SkinData, SKINS } from '../constants/skins';
import { StarField } from '../components/StarField';
import { Star } from '../engine/GameEngine';

interface SkinsScreenProps {
  selectedSkinId: string;
  unlockedSkinIds: string[];
  currency: number;
  onSelectSkin: (skinId: string) => void;
  onUnlockSkin: (skinId: string) => void;
  onBack: () => void;
  stars: Star[];
}

export const SkinsScreen: React.FC<SkinsScreenProps> = ({
  selectedSkinId,
  unlockedSkinIds,
  currency,
  onSelectSkin,
  onUnlockSkin,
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

  const cardWidth = (SCREEN.width - 60 - 20) / 3; // 3 per row with gaps

  const renderSkinCard = (skin: SkinData) => {
    const isUnlocked = unlockedSkinIds.includes(skin.id);
    const isSelected = selectedSkinId === skin.id;
    const canAfford = currency >= skin.price;

    return (
      <TouchableOpacity
        key={skin.id}
        style={[
          styles.card,
          {
            width: cardWidth,
            borderColor: isSelected
              ? COLORS.neonBlue
              : isUnlocked
              ? 'rgba(136, 136, 170, 0.3)'
              : 'rgba(136, 136, 170, 0.1)',
            backgroundColor: isSelected
              ? 'rgba(0, 212, 255, 0.08)'
              : COLORS.darkPanelAlpha,
          },
        ]}
        onPress={() => {
          if (isSelected) return;
          if (isUnlocked) {
            onSelectSkin(skin.id);
          } else if (canAfford) {
            onUnlockSkin(skin.id);
          }
        }}
        activeOpacity={0.7}
      >
        {/* Ship preview */}
        <View
          style={[
            styles.preview,
            {
              backgroundColor: `${skin.color}20`,
              borderColor: `${skin.color}40`,
            },
          ]}
        >
          <View
            style={[
              styles.shipPreview,
              { backgroundColor: skin.color },
            ]}
          />
          {!isUnlocked && (
            <View style={styles.lockOverlay}>
              <Text style={styles.lockIcon}>🔒</Text>
            </View>
          )}
        </View>

        {/* Name */}
        <Text
          style={[
            styles.skinName,
            { color: isSelected ? COLORS.neonBlue : COLORS.lightText },
          ]}
          numberOfLines={1}
        >
          {skin.name}
        </Text>

        {/* Status */}
        {isSelected ? (
          <View style={[styles.statusBadge, { backgroundColor: 'rgba(0, 212, 255, 0.15)' }]}>
            <Text style={[styles.statusText, { color: COLORS.neonBlue }]}>SELECTED</Text>
          </View>
        ) : isUnlocked ? (
          <View style={[styles.statusBadge, { backgroundColor: 'rgba(0, 255, 136, 0.1)' }]}>
            <Text style={[styles.statusText, { color: COLORS.successGreen }]}>SELECT</Text>
          </View>
        ) : (
          <View style={[styles.statusBadge, { backgroundColor: 'rgba(255, 215, 0, 0.1)' }]}>
            <Text style={[styles.statusText, { color: canAfford ? COLORS.gold : COLORS.mutedText }]}>
              🪙 {skin.price}
            </Text>
          </View>
        )}
      </TouchableOpacity>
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
          <Text style={styles.title}>SKINS</Text>
          <View style={styles.currencyBadge}>
            <Text style={styles.currencyText}>🪙 {currency}</Text>
          </View>
        </View>

        {/* Grid */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        >
          {SKINS.map(renderSkinCard)}
        </ScrollView>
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
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    fontFamily: FONTS.title,
    color: COLORS.cosmicPurple,
    letterSpacing: 4,
    textShadowColor: COLORS.cosmicPurple,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  currencyBadge: {
    backgroundColor: COLORS.darkPanelAlpha,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 215, 0, 0.3)',
  },
  currencyText: {
    color: COLORS.gold,
    fontSize: 14,
    fontWeight: '700',
    fontFamily: FONTS.semiBold,
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    gap: 10,
    paddingBottom: 40,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 10,
    alignItems: 'center',
    marginBottom: 4,
  },
  preview: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    overflow: 'hidden',
  },
  shipPreview: {
    width: 32,
    height: 24,
    borderRadius: 6,
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 10, 26, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  lockIcon: {
    fontSize: 22,
  },
  skinName: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: FONTS.semiBold,
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
    fontFamily: FONTS.title,
    letterSpacing: 1,
  },
});
