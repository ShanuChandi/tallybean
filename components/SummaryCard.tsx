import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import Animated, {
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  interpolateColor,
  Extrapolation,
} from 'react-native-reanimated';
import { theme } from '../constants/theme';

const HEADER_CONTENT_HEIGHT = 84; // paddingTop(16) + icon(44) + paddingBottom(24)

interface SummaryCardProps {
  todaySpend: string;
  weekSpend: string;
  monthSpend: string;
  scrollY?: SharedValue<number>;
  safeAreaTop?: number;
  headerContentHeight?: number;
}

export default function SummaryCard({ todaySpend, weekSpend, monthSpend, scrollY, safeAreaTop = 0, headerContentHeight = HEADER_CONTENT_HEIGHT }: SummaryCardProps) {
  const defaultScrollY = useSharedValue(0);
  const sv = scrollY ?? defaultScrollY;

  const topPadding = safeAreaTop + headerContentHeight;
  const initialMarginTop = topPadding + 16;
  const HEADER_ACTIVE_Y = 80;

  const cardStyle = useAnimatedStyle(() => ({
    borderTopColor: interpolateColor(
      sv.value,
      [0, initialMarginTop],
      [theme.colors.cardDarkBorder, theme.colors.cardDark]
    ),
    borderTopLeftRadius: interpolate(sv.value, [0, initialMarginTop], [32, 0], Extrapolation.CLAMP),
    borderTopRightRadius: interpolate(sv.value, [0, initialMarginTop], [32, 0], Extrapolation.CLAMP),
    borderBottomLeftRadius: interpolate(sv.value, [0, HEADER_ACTIVE_Y + initialMarginTop], [32, 24], Extrapolation.CLAMP),
    borderBottomRightRadius: interpolate(sv.value, [0, HEADER_ACTIVE_Y + initialMarginTop], [32, 24], Extrapolation.CLAMP),
    elevation: interpolate(sv.value, [0, 40 + initialMarginTop], [10, 4], Extrapolation.CLAMP),
    marginBottom: interpolate(sv.value, [0, HEADER_ACTIVE_Y + initialMarginTop], [32, 16], Extrapolation.CLAMP),
    paddingTop: interpolate(sv.value, [initialMarginTop, HEADER_ACTIVE_Y + initialMarginTop], [24, 0], Extrapolation.CLAMP),
  }));

  const containerStyle = useAnimatedStyle(() => ({
    // Card physically scrolls up from initialMarginTop to topPadding (which leaves it nicely directly under the fixed header)
    marginTop: interpolate(sv.value, [0, initialMarginTop], [initialMarginTop, topPadding], Extrapolation.CLAMP),
    // Side margins collapse as we scroll up towards the header
    paddingHorizontal: interpolate(sv.value, [0, initialMarginTop], [16, 0], Extrapolation.CLAMP),
  }));

  const orb1Style = useAnimatedStyle(() => ({
    opacity: interpolate(sv.value, [0, initialMarginTop], [0.25, 0], Extrapolation.CLAMP),
  }));

  const topRowStyle = useAnimatedStyle(() => ({
    marginBottom: interpolate(sv.value, [initialMarginTop, HEADER_ACTIVE_Y + initialMarginTop], [28, 0], Extrapolation.CLAMP),
  }));

  const bottomRowStyle = useAnimatedStyle(() => ({
    maxHeight: interpolate(sv.value, [initialMarginTop, HEADER_ACTIVE_Y + initialMarginTop], [200, 0], Extrapolation.CLAMP),
    opacity: interpolate(sv.value, [initialMarginTop, 50 + initialMarginTop], [1, 0], Extrapolation.CLAMP),
    overflow: 'hidden' as const,
  }));

  return (
    <Animated.View style={containerStyle}>
      <Animated.View style={[styles.summaryWidget, cardStyle]}>
        {/* Decorative Glowing Orbs */}
        <Animated.View style={[styles.glowOrb1, orb1Style]} />
        <View style={styles.glowOrb2} />

      <Animated.View style={[styles.summaryTop, topRowStyle]}>
        <View style={styles.summaryTopLeft}>
          <Text style={styles.summarySubtitle}>TODAY'S SPENDS</Text>
          <Text
            style={styles.summaryTitle}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            {todaySpend}
          </Text>
        </View>
        <View style={styles.iconWrapper}>
          <MaterialIcons name="auto-graph" size={28} color="#fff" />
        </View>
      </Animated.View>

      <Animated.View style={bottomRowStyle}>
        <View style={styles.summaryBottomRow}>
          <View style={styles.summaryBottomBox}>
            <Text style={styles.summarySmallTitle}>THIS WEEK</Text>
            <Text
              style={styles.summarySmallValue}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {weekSpend}
            </Text>
          </View>
          <View style={styles.summaryDividerVert} />
          <View style={styles.summaryBottomBox}>
            <Text style={styles.summarySmallTitle}>THIS MONTH</Text>
            <Text
              style={styles.summarySmallValue}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {monthSpend}
            </Text>
          </View>
        </View>
      </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  summaryWidget: {
    backgroundColor: theme.colors.cardDark,
    // borderBottomLeftRadius: 32, // handled by animation
    // borderBottomRightRadius: 32, // handled by animation
    padding: 24,
    // marginBottom: 32, // handled by animation
    position: 'relative',
    overflow: 'hidden',
    shadowColor: theme.colors.cardDark,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: theme.colors.cardDarkBorder,
  },
  glowOrb1: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.orb2,
  },
  glowOrb2: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.orb1,
    opacity: 0.2,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTopLeft: {
    flex: 1,
    paddingRight: 16,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  summarySubtitle: {
    color: theme.colors.textLight,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  summaryTitle: {
    color: theme.colors.textInverse,
    fontSize: 36,
    fontWeight: 'bold',
    letterSpacing: -1,
  },
  summaryBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  summaryBottomBox: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  summaryDividerVert: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  summarySmallTitle: {
    color: theme.colors.textLight,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 6,
  },
  summarySmallValue: {
    color: theme.colors.textInverse,
    fontSize: 18,
    fontWeight: '700',
  },
});
