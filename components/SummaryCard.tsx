import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { theme } from '../constants/theme';

interface SummaryCardProps {
  todaySpend: string;
  weekSpend: string;
  monthSpend: string;
}

export default function SummaryCard({ todaySpend, weekSpend, monthSpend }: SummaryCardProps) {
  return (
    <View style={styles.summaryWidget}>
      {/* Decorative Glowing Orbs */}
      <View style={styles.glowOrb1} />
      <View style={styles.glowOrb2} />
      
      <View style={styles.summaryTop}>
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
      </View>
      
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
    </View>
  );
}

const styles = StyleSheet.create({
  summaryWidget: {
    backgroundColor: theme.colors.cardDark,
    marginHorizontal: 24,
    borderRadius: 32,
    padding: 24,
    marginBottom: 32,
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
    top: -50,
    right: -20,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: theme.colors.orb1,
    opacity: 0.25,
  },
  glowOrb2: {
    position: 'absolute',
    bottom: -40,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.orb2,
    opacity: 0.2,
  },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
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
