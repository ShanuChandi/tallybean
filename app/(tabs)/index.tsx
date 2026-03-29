import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useRef, useState } from 'react';
import { Animated as RNAnimated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolateColor,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import { useScrollToTop } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AddExpenseModal from '../../components/AddExpenseModal';
import AnimatedCalendar from '../../components/AnimatedCalendar';
import BeanConfetti, { BeanConfettiRef } from '../../components/BeanConfetti';
import SummaryCard from '../../components/SummaryCard';
import {
  CATEGORIES,
  COLOR_MAP,
  SUMMARY,
  formatLKR,
  getExpensesForDate,
  getMonthTotal,
  getWeekTotal,
} from '../../constants/dummyData';
import { theme } from '../../constants/theme';

export default function Dashboard() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const confettiRef = useRef<BeanConfettiRef>(null);
  const insets = useSafeAreaInsets();
  const beanScale = useRef(new RNAnimated.Value(1)).current;
  const beanRotate = useRef(new RNAnimated.Value(0)).current;
  const scrollY = useSharedValue(0);
  const scrollRef = useRef<any>(null);
  useScrollToTop(scrollRef);
  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => { scrollY.value = event.contentOffset.y; },
  });

  // HEADER_CONTENT_HEIGHT = paddingTop(16) + icon(44) + paddingBottom(24) = 84
  const HEADER_CONTENT_HEIGHT = 84;

  const fixedHeaderBgStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      scrollY.value,
      [0, 80],
      [theme.colors.background, theme.colors.cardDark],
    ),
  }));

  const headerTitleStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      scrollY.value,
      [0, 60],
      [theme.colors.textTitle, '#ffffff'],
    ),
  }));

  const fixedHeaderOrbStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      scrollY.value,
      [40, 80],
      [0, 0.25],
      Extrapolation.CLAMP
    ),
  }));

  // ── Data derived from dummyData ──────────────────────────────────
  const selectedDateExpenses = useMemo(() => getExpensesForDate(selectedDate), [selectedDate]);

  /** Total spend for the selected date (formatted) */
  const selectedDayTotal = useMemo(() =>
    formatLKR(selectedDateExpenses.reduce((sum, e) => sum + e.amount, 0)),
    [selectedDateExpenses]
  );

  /** Per-category spend for the selected date */
  const categorySpendMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const exp of selectedDateExpenses) {
      map[exp.categoryId] = (map[exp.categoryId] ?? 0) + exp.amount;
    }
    return map;
  }, [selectedDateExpenses]);

  /** SummaryCard values: today is always "today", week/month from dummyData */
  const summaryValues = useMemo(() => ({
    todaySpend:  selectedDate === todayStr ? SUMMARY.todaySpend  : selectedDayTotal,
    weekSpend:   formatLKR(getWeekTotal(selectedDate)),
    monthSpend:  formatLKR(getMonthTotal(selectedDate)),
  }), [selectedDate, todayStr, selectedDayTotal]);

  const handleBeanPress = () => {
    

    // Beat 1 — heavy thud on press
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);

    // Beat 2 — success notification synced with the hold phase (350ms later)
    // setTimeout(() => {
    //   Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // }, 350);

    // Beat 3 — rapid selection ticks during wiggle phase (~600ms later)
    setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      confettiRef.current?.trigger()
    }, 1000);
    setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 1080);
    setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 1140);
    setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 1200);
    setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft), 1950);

    // Reset both values to identity instantly before re-running
    beanScale.stopAnimation();
    beanRotate.stopAnimation();
    beanScale.setValue(1);
    beanRotate.setValue(0);

    // Phase 1: Zoom up + slight clockwise tilt (150ms)
    // Phase 2: Hold at peak for 200ms
    // Phase 3: Rapid L→R→L→R wiggle
    // Phase 4: Spring back to resting position smoothly
    RNAnimated.sequence([
      // Phase 1 — zoom + tilt simultaneously
      RNAnimated.parallel([
        RNAnimated.spring(beanScale, {
          toValue: 1.35,
          friction: 6,
          tension: 180,
          useNativeDriver: true,
        }),
        RNAnimated.timing(beanRotate, {
          toValue: 18,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
      // Phase 2 — hold at peak (delay trick via 0-change timing)
      RNAnimated.delay(200),
      // Phase 3 — wiggle: right is already at +18, go -18 → +14 → -10 → +6 → 0
      RNAnimated.sequence([
        RNAnimated.timing(beanRotate, { toValue: -18, duration: 90, useNativeDriver: true }),
        RNAnimated.timing(beanRotate, { toValue: 14, duration: 80, useNativeDriver: true }),
        RNAnimated.timing(beanRotate, { toValue: -10, duration: 70, useNativeDriver: true }),
        RNAnimated.timing(beanRotate, { toValue: 6, duration: 60, useNativeDriver: true }),
        RNAnimated.timing(beanRotate, { toValue: 0, duration: 55, useNativeDriver: true }),
      ]),
      RNAnimated.delay(150),
      // Phase 4 — spring scale back to 1 with nice bounce
      RNAnimated.spring(beanScale, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        stickyHeaderIndices={[0]}
      >
        {/* Index 0: Sticky Container for Summary + Calendar */}
        <View style={{ backgroundColor: theme.colors.background, zIndex: 10, overflow: 'visible' }}>
          <SummaryCard
            todaySpend={summaryValues.todaySpend}
            weekSpend={summaryValues.weekSpend}
            monthSpend={summaryValues.monthSpend}
            scrollY={scrollY}
            safeAreaTop={insets.top}
            headerContentHeight={HEADER_CONTENT_HEIGHT}
          />

          {/* Dynamic Calendar Header & Strip extracted to Reusable Component */}
          <AnimatedCalendar 
            selectedDate={selectedDate} 
            onSelectDate={setSelectedDate} 
          />

          {/* Smooth gradient effectively blurring the hard margin as content scrolls underneath */}
          <LinearGradient
            colors={[theme.colors.background, 'rgba(246, 247, 248, 0)']}
            style={{
              position: 'absolute',
              bottom: -24,
              left: 0,
              right: 0,
              height: 24,
            }}
            pointerEvents="none"
          />
        </View>

        {/* Categories Section */}
        <View style={styles.categoriesSection}>
          <View style={styles.categoriesHeader}>
            <Text style={styles.categoriesTitle}>Quick Log</Text>
          </View>

          <View style={styles.categoryList}>
            {CATEGORIES.map((cat) => {
              const spent = categorySpendMap[cat.id];
              const colors = COLOR_MAP[cat.color];
              const subtitle = spent
                ? `Spent: ${formatLKR(spent)}`
                : 'No activity';
              return (
                <CategoryItem
                  key={cat.id}
                  title={cat.title}
                  subtitle={subtitle}
                  icon={cat.icon}
                  iconColor={colors.text}
                  iconBg={colors.bg}
                />
              );
            })}
          </View>
        </View>
        
        {/* Bottom Padding for floating nav and tab bar */}
        <View style={{height: 140}} />
      </Animated.ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab} 
        activeOpacity={0.8}
        onPress={() => setIsAddModalOpen(true)}
      >
        <MaterialIcons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      {/* Add Expense Modal */}
      <AddExpenseModal 
        visible={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
      />

      <BeanConfetti ref={confettiRef} />

      {/* Fixed Header — floats above everything, bg fades to transparent on scroll */}
      <Animated.View style={[styles.fixedHeader, fixedHeaderBgStyle]} pointerEvents="box-none">
        <Animated.View style={[styles.glowOrbTop, fixedHeaderOrbStyle]} pointerEvents="none" />
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <Animated.Text style={[styles.headerTitle, { fontFamily: 'Nunito_700Bold' }, headerTitleStyle]}>
            Tally<Text style={{ color: theme.colors.primary, fontFamily: 'Kavoon_400Regular' }}>Bean.</Text>
          </Animated.Text>
          <TouchableOpacity activeOpacity={1} onPress={handleBeanPress}>
            <RNAnimated.View style={{
              transform: [
                { scale: beanScale },
                { rotate: beanRotate.interpolate({ inputRange: [-15, 15], outputRange: ['-15deg', '15deg'] }) },
              ],
            }}>
              <Image
                source={require('../../assets/images/icon.svg')}
                style={{ width: 44, height: 44 }}
                contentFit="contain"
              />
            </RNAnimated.View>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </View>
  );
}

function CategoryItem({ title, subtitle, icon, iconColor, iconBg }: any) {
  return (
    <View style={styles.categoryItem}>
      <View style={styles.categoryLeft}>
        <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
          <MaterialIcons name="add" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.categoryTextContainer}>
          <Text style={styles.categoryItemTitle}>{title}</Text>
          <Text style={styles.categoryItemSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <View style={[styles.categoryIconContainer, { backgroundColor: iconBg }]}>
        <MaterialIcons name={icon as any} size={24} color={iconColor} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    overflow: 'hidden',
  },
  glowOrbTop: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.orb2,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.textTitle,
    letterSpacing: -0.5,
  },

  categoriesSection: {
    paddingHorizontal: 24,
    marginTop: 8,
  },
  categoriesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoriesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.textTitle,
  },
  seeAllText: {
    color: theme.colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  categoryList: {
    gap: 12,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    // marginBottom: 12,
  },
  categoryLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
    marginRight: 16,
  },
  categoryTextContainer: {},
  categoryItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textTitle,
    marginBottom: 2,
  },
  categoryItemSubtitle: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  categoryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 96,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});
