import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, NativeScrollEvent, NativeSyntheticEvent, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { theme } from '../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_WIDTH = 56;
const ITEM_SPACING = 16;
const FULL_ITEM_WIDTH = ITEM_WIDTH + ITEM_SPACING;
const SIDE_PADDING = (SCREEN_WIDTH - ITEM_WIDTH - ITEM_SPACING) / 2;

const TODAY_INDEX = 60;

interface AnimatedCalendarProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export default function AnimatedCalendar({ selectedDate, onSelectDate }: AnimatedCalendarProps) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const dates = useMemo(() => {
    const datesArr = [];
    const today = new Date();
    for (let i = -60; i <= 60; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      datesArr.push({
        dateObj: d,
        day: d.toLocaleDateString('en-US', { weekday: 'short' }),
        date: d.getDate().toString(),
        fullStr: d.toISOString().split('T')[0],
        isToday: i === 0,
        formattedMonth: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      });
    }
    return datesArr;
  }, []);

  const flatListRef = useRef<any>(null);
  const scrollX = useRef(new Animated.Value(TODAY_INDEX * FULL_ITEM_WIDTH)).current;
  const lastHapticIndex = useRef(TODAY_INDEX);
  const selectedDateRef = useRef(selectedDate);
  selectedDateRef.current = selectedDate;

  const scrollToIndex = useCallback((index: number, animated = true) => {
    flatListRef.current?.scrollToOffset({
      offset: index * FULL_ITEM_WIDTH,
      animated,
    });
  }, []);

  const goToToday = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onSelectDate(todayStr);
    scrollToIndex(TODAY_INDEX, true);
  }, [todayStr, onSelectDate, scrollToIndex]);

  useEffect(() => {
    setTimeout(() => {
      scrollToIndex(TODAY_INDEX, false);
    }, 100);
  }, [scrollToIndex]);

  // Haptic ticks while scrolling
  useEffect(() => {
    const listener = scrollX.addListener(({ value }) => {
      const index = Math.round(value / FULL_ITEM_WIDTH);
      if (lastHapticIndex.current !== index && index >= 0 && index < dates.length) {
        lastHapticIndex.current = index;
        Haptics.selectionAsync();
      }
    });
    return () => {
      scrollX.removeListener(listener);
    };
  }, [scrollX, dates.length]);

  // Update parent state when scroll settles
  const handleScrollEnd = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const index = Math.round(x / FULL_ITEM_WIDTH);
    const clampedIndex = Math.max(0, Math.min(index, dates.length - 1));
    if (dates[clampedIndex] && dates[clampedIndex].fullStr !== selectedDateRef.current) {
      onSelectDate(dates[clampedIndex].fullStr);
    }
  }, [dates, onSelectDate]);

  const currentMonthDisplay = useMemo(() => {
    const selectedObj = dates.find(d => d.fullStr === selectedDate);
    return selectedObj ? selectedObj.formattedMonth : '';
  }, [selectedDate, dates]);

  const [monthDisplay, setMonthDisplay] = useState(currentMonthDisplay);
  const monthOpacity = useRef(new Animated.Value(1)).current;
  const monthTranslateX = useRef(new Animated.Value(0)).current;

  // Smooth slide and cross-fade transition for Month text
  useEffect(() => {
    if (currentMonthDisplay !== monthDisplay) {
      // Step 1: Slide out to the left and fade out
      Animated.parallel([
        Animated.timing(monthOpacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(monthTranslateX, {
          toValue: -15,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Step 2: Swap the text and reset translation to the right instantly
        setMonthDisplay(currentMonthDisplay);
        monthTranslateX.setValue(15);
        
        // Step 3: Slide in from the right and fade in
        Animated.parallel([
          Animated.timing(monthOpacity, {
            toValue: 1,
            duration: 200, // Slightly slower on the entrance for elegance
            useNativeDriver: true,
          }),
          Animated.spring(monthTranslateX, {
            toValue: 0,
            bounciness: 8,
            useNativeDriver: true,
          }),
        ]).start();
      });
    }
  }, [currentMonthDisplay, monthDisplay, monthOpacity, monthTranslateX]);

  // Smooth Scale/Fade transition for Today pill
  const isTodaySelected = selectedDate === todayStr;
  const pillOpacity = useRef(new Animated.Value(isTodaySelected ? 0 : 1)).current;
  const pillScale = useRef(new Animated.Value(isTodaySelected ? 0.8 : 1)).current;

  useEffect(() => {
    if (isTodaySelected) {
      Animated.parallel([
        Animated.timing(pillScale, {
          toValue: 0.8,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(pillOpacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.spring(pillScale, {
          toValue: 1,
          bounciness: 12,
          useNativeDriver: true,
        }),
        Animated.timing(pillOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isTodaySelected, pillOpacity, pillScale]);

  return (
    <>
      {/* Dynamic Calendar Header */}
      <View style={styles.calendarHeaderContainer}>
        <Animated.Text style={[styles.calendarHeading, { opacity: monthOpacity, transform: [{ translateX: monthTranslateX }] }]}>
          {monthDisplay}
        </Animated.Text>
        <Animated.View 
          style={{ opacity: pillOpacity, transform: [{ scale: pillScale }] }} 
          pointerEvents={isTodaySelected ? 'none' : 'auto'}
        >
          <TouchableOpacity onPress={goToToday} activeOpacity={0.8} style={styles.todayPillShadow}>
            <LinearGradient
              colors={[theme.colors.primaryGradientStart, theme.colors.primary, theme.colors.primaryGradientEnd]}
              start={{ x: 0.1, y: 0.1 }}
              end={{ x: 0.9, y: 1.2 }}
              locations={[0, 0.4, 1]}
              style={styles.todayPill}
            >
              <MaterialIcons name="event-available" size={14} color="#fff" />
              <Text style={styles.todayPillText}>Today</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Calendar Strip */}
      <View style={{ marginBottom: 4 }}>
        <Animated.FlatList
          ref={flatListRef}
          data={dates}
          keyExtractor={(item) => item.fullStr}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: SIDE_PADDING,
            paddingVertical: 24, // Prevents top/bottom shadow clipping
            alignItems: 'center',
          }}
          snapToInterval={FULL_ITEM_WIDTH}
          snapToAlignment="start"
          decelerationRate="fast"
          getItemLayout={(_data, index) => ({
            length: FULL_ITEM_WIDTH,
            offset: FULL_ITEM_WIDTH * index,
            index,
          })}
          initialScrollIndex={TODAY_INDEX}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
          onScrollEndDrag={handleScrollEnd}
          onMomentumScrollEnd={handleScrollEnd}
          onScrollToIndexFailed={(info) => {
            setTimeout(() => {
              scrollToIndex(info.index, true);
            }, 100);
          }}
          renderItem={({ item, index }) => (
            <CalendarDateItem
              item={item}
              index={index}
              scrollX={scrollX}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onSelectDate(item.fullStr);
                scrollToIndex(index, true);
              }}
            />
          )}
        />
      </View>
    </>
  );
}

// Extracted to its own component to avoid re-creating interpolations every render
const CalendarDateItem = React.memo(({ item, index, scrollX, onPress }: {
  item: any;
  index: number;
  scrollX: Animated.Value;
  onPress: () => void;
}) => {
  const inputRange = [
    (index - 1) * FULL_ITEM_WIDTH,
    index * FULL_ITEM_WIDTH,
    (index + 1) * FULL_ITEM_WIDTH,
  ];

  // Scale + opacity driven by scroll position (edge → center)
  const scale = scrollX.interpolate({
    inputRange,
    outputRange: [0.85, 1.15, 0.85],
    extrapolate: 'clamp',
  });
  const itemOpacity = scrollX.interpolate({
    inputRange,
    outputRange: [0.75, 1, 0.75],
    extrapolate: 'clamp',
  });

  // Blue overlay opacity: appears when item is near center.
  // Uses a tighter range (±0.5 items) so the blue snaps in crisply.
  const activeOpacity = scrollX.interpolate({
    inputRange: [
      (index - 0.5) * FULL_ITEM_WIDTH,
      index * FULL_ITEM_WIDTH,
      (index + 0.5) * FULL_ITEM_WIDTH,
    ],
    outputRange: [0, 1, 0],
    extrapolate: 'clamp',
  });

  // Inverse opacity for the today indicator dot (hide when blue overlay is showing)
  const todayDotOpacity = item.isToday
    ? scrollX.interpolate({
        inputRange: [
          (index - 0.5) * FULL_ITEM_WIDTH,
          index * FULL_ITEM_WIDTH,
          (index + 0.5) * FULL_ITEM_WIDTH,
        ],
        outputRange: [1, 0, 1],
        extrapolate: 'clamp',
      })
    : undefined;

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress}>
      <Animated.View style={[
        styles.calendarItem,
        { marginHorizontal: ITEM_SPACING / 2 },
        { transform: [{ scale }], opacity: itemOpacity },
        // Add a subtle dynamic shadow for the active state
        {
          shadowColor: theme.colors.primary,
          shadowOpacity: scrollX.interpolate({
            inputRange: [
              (index - 0.5) * FULL_ITEM_WIDTH,
              index * FULL_ITEM_WIDTH,
              (index + 0.5) * FULL_ITEM_WIDTH,
            ],
            outputRange: [0, 0.4, 0],
            extrapolate: 'clamp',
          }) as any,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 4 },
        }
      ]}>
        {/* Inactive state content (dark text on white bg — always rendered) */}
        <Text style={[styles.calendarDay, { color: '#64748b' }]}>{item.day}</Text>
        <Text style={styles.calendarDate}>{item.date}</Text>

        {/* Active state overlay: blue bg + white text, opacity driven by scroll */}
        <Animated.View style={[
          StyleSheet.absoluteFillObject,
          { opacity: activeOpacity },
        ]}>
          <LinearGradient
            colors={[theme.colors.primaryGradientStart, theme.colors.primary, theme.colors.primaryGradientEnd]}
            start={{ x: 0.1, y: 0.1 }}
            end={{ x: 0.9, y: 1.2 }}
            locations={[0, 0.5, 1]}
            style={styles.activeOverlay}
          >
            <Text style={[styles.calendarDay, styles.calendarTextActive]}>{item.day}</Text>
            <Text style={[styles.calendarDate, styles.calendarTextActive]}>{item.date}</Text>
            <View style={styles.calendarDot} />
          </LinearGradient>
        </Animated.View>

        {/* Today indicator dot (visible only when today is NOT the active/centered item) */}
        {item.isToday && todayDotOpacity && (
          <Animated.View style={[styles.todayDotContainer, { opacity: todayDotOpacity }]}>
            <View style={styles.todayDot} />
          </Animated.View>
        )}
      </Animated.View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  calendarHeaderContainer: {
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    height: 32,
  },
  calendarHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  todayPillShadow: {
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  todayPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)', // Inner glass reflection
  },
  todayPillText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  calendarItem: {
    width: ITEM_WIDTH,
    height: 84, // Slightly taller for elegance
    borderRadius: 20, // More rounded corners
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#94a3b8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  activeOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)', // Inner glass reflection
  },
  calendarDay: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  calendarDate: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  calendarTextActive: {
    color: '#fff',
  },
  calendarDot: {
    width: 6,
    height: 6,
    backgroundColor: '#fff',
    borderRadius: 3,
    position: 'absolute',
    bottom: 10,
    shadowColor: '#fff', // Slight glow for the dot
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
  },
  todayDotContainer: {
    position: 'absolute',
    bottom: 10,
    width: '100%',
    alignItems: 'center',
  },
  todayDot: {
    width: 5,
    height: 5,
    backgroundColor: theme.colors.primary,
    borderRadius: 2.5,
  },
});
