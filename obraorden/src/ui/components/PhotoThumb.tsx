import React from 'react';
import { Image, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import type { Photo } from '@/domain/types';

import { colors, radius, spacing } from '../theme';
import { AppText } from './Text';

export interface PhotoThumbProps {
  photo: Photo;
  size?: number;
  selected?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  caption?: string;
  style?: ViewStyle;
  testID?: string;
}

export function PhotoThumb({
  photo,
  size = 88,
  selected,
  onPress,
  onLongPress,
  caption,
  style,
  testID,
}: PhotoThumbProps) {
  const source = { uri: photo.thumbnailUri ?? photo.localUri };
  const isSketch = Boolean(photo.sketch);
  const defaultLabel = isSketch ? 'Croquis con medidas' : 'Fotografía de la visita';

  const image = (
    <View style={[styles.wrapper, { width: size }, style]}>
      <View style={[styles.frame, { width: size, height: size }, selected && styles.selected]}>
        <Image
          source={source}
          style={styles.image}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        {isSketch ? (
          <View style={styles.sketchBadge} accessibilityElementsHidden>
            <AppText variant="micro">📐</AppText>
          </View>
        ) : null}
        {selected ? (
          <View style={styles.badge}>
            <AppText variant="micro" color={colors.textInverse}>
              ✓
            </AppText>
          </View>
        ) : null}
      </View>
      {caption ? (
        <AppText variant="micro" muted numberOfLines={1} style={styles.caption}>
          {caption}
        </AppText>
      ) : null}
    </View>
  );

  if (!onPress && !onLongPress) return image;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="imagebutton"
      accessibilityLabel={caption ?? defaultLabel}
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [pressed && styles.pressed]}>
      {image}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  frame: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceMuted,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: { borderColor: colors.action },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: colors.action,
    borderRadius: radius.pill,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sketchBadge: {
    position: 'absolute',
    top: 4,
    left: 4,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  caption: { textAlign: 'center' },
  pressed: { opacity: 0.75 },
});
