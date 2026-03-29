import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import React, { useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AddExpenseModal from '../../components/AddExpenseModal';
import AnimatedCalendar from '../../components/AnimatedCalendar';
import BeanConfetti, { BeanConfettiRef } from '../../components/BeanConfetti';
import SummaryCard from '../../components/SummaryCard';
import { theme } from '../../constants/theme';

export default function Dashboard() {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const confettiRef = useRef<BeanConfettiRef>(null);
  const beanScale = useRef(new Animated.Value(1)).current;
  const beanRotate = useRef(new Animated.Value(0)).current;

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
    Animated.sequence([
      // Phase 1 — zoom + tilt simultaneously
      Animated.parallel([
        Animated.spring(beanScale, {
          toValue: 1.35,
          friction: 6,
          tension: 180,
          useNativeDriver: true,
        }),
        Animated.timing(beanRotate, {
          toValue: 18,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
      // Phase 2 — hold at peak (delay trick via 0-change timing)
      Animated.delay(200),
      // Phase 3 — wiggle: right is already at +18, go -18 → +14 → -10 → +6 → 0
      Animated.sequence([
        Animated.timing(beanRotate, { toValue: -18, duration: 90, useNativeDriver: true }),
        Animated.timing(beanRotate, { toValue: 14, duration: 80, useNativeDriver: true }),
        Animated.timing(beanRotate, { toValue: -10, duration: 70, useNativeDriver: true }),
        Animated.timing(beanRotate, { toValue: 6, duration: 60, useNativeDriver: true }),
        Animated.timing(beanRotate, { toValue: 0, duration: 55, useNativeDriver: true }),
      ]),
      Animated.delay(150),
      // Phase 4 — spring scale back to 1 with nice bounce
      Animated.spring(beanScale, {
        toValue: 1,
        friction: 4,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Top Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            Tally<Text style={{ color: theme.colors.primary, fontFamily: 'Kavoon_400Regular' }}>Bean.</Text>
          </Text>
          <TouchableOpacity activeOpacity={1} onPress={handleBeanPress}>
            <Animated.View style={{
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
            </Animated.View>
          </TouchableOpacity>
        </View>

        {/* Premium Summary Widget */}
        {/* Premium Summary Widget */}
        <SummaryCard 
          todaySpend="LKR 1,500" 
          weekSpend="LKR 12,450" 
          monthSpend="LKR 48,200,000" 
        />

        {/* Dynamic Calendar Header & Strip extracted to Reusable Component */}
        <AnimatedCalendar 
          selectedDate={selectedDate} 
          onSelectDate={setSelectedDate} 
        />

        {/* Categories Section */}
        <View style={styles.categoriesSection}>
          <View style={styles.categoriesHeader}>
            <Text style={styles.categoriesTitle}>Quick Log</Text>
            {/* <TouchableOpacity>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity> */}
          </View>

          <View style={styles.categoryList}>
            <CategoryItem 
              title="Traveling" 
              subtitle="Today: LKR 450" 
              icon="directions-bus" 
              iconColor="#2563eb" 
              iconBg="#dbeafe" 
            />
            <CategoryItem 
              title="Foods" 
              subtitle="Today: LKR 1,050" 
              icon="restaurant" 
              iconColor="#ea580c" 
              iconBg="#ffedd5" 
            />
            <CategoryItem 
              title="Utilities" 
              subtitle="No activity today" 
              icon="lightbulb" 
              iconColor="#9333ea" 
              iconBg="#f3e8ff" 
            />
            <CategoryItem 
              title="Shopping" 
              subtitle="Last: 2 days ago" 
              icon="shopping-bag" 
              iconColor="#db2777" 
              iconBg="#fce7f3" 
            />
          </View>
        </View>
        
        {/* Bottom Padding for floating nav and tab bar */}
        <View style={{height: 140}} />
      </ScrollView>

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
    </SafeAreaView>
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
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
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
