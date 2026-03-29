import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

export default function SubscriptionsScreen() {
  const [activeTab, setActiveTab] = useState('Active');
  const tabs = ['Active', 'Paused', 'Upcoming'];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Subscriptions</Text>
        <TouchableOpacity style={styles.addButton} activeOpacity={0.8}>
          <MaterialIcons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <View style={styles.tabsRow}>
          {tabs.map((tab) => (
            <TouchableOpacity 
              key={tab} 
              style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Scrollable List Area */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <SubscriptionCard 
          title="Netflix"
          badge="Monthly"
          amount="$15.99"
          date="Oct 12"
          icon="movie"
          iconColor="#dc2626"
          iconBg="#fee2e2"
        />
        <SubscriptionCard 
          title="Spotify"
          badge="Monthly"
          amount="$9.99"
          date="Oct 18"
          icon="audiotrack"
          iconColor="#16a34a"
          iconBg="#dcfce7"
        />
        <SubscriptionCard 
          title="ChatGPT Plus"
          badge="Monthly"
          amount="$20.00"
          date="Oct 24"
          icon="smart-toy"
          iconColor="#334155"
          iconBg="#f1f5f9"
        />
        <SubscriptionCard 
          title="Adobe CC"
          badge="Annual"
          amount="$52.99"
          date="Nov 01"
          icon="palette"
          iconColor="#2563eb"
          iconBg="#dbeafe"
        />
        <SubscriptionCard 
          title="FitLife Gym"
          badge="Weekly"
          amount="$12.50"
          date="Mon"
          icon="fitness-center"
          iconColor="#ea580c"
          iconBg="#ffedd5"
        />
        
        {/* Padding so last item isn't hidden behind footer summary */}
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Sticky Footer Summary */}
      <View style={styles.footerSummary}>
        <View style={styles.footerRow}>
          <View>
            <Text style={styles.footerLabel}>TOTAL MONTHLY RECURRING</Text>
            <Text style={styles.footerAmount}>$148.97</Text>
          </View>
          <View style={styles.footerIconContainer}>
            <MaterialIcons name="analytics" size={24} color="#137fec" />
          </View>
        </View>
        {/* Extra padding to float above bottom nav tabs */}
        <View style={{ height: Platform.OS === 'ios' ? 70 : 60 }} />
      </View>
    </SafeAreaView>
  );
}

function SubscriptionCard({ title, badge, amount, date, icon, iconColor, iconBg }: any) {
  return (
    <View style={styles.card}>
      <View style={styles.cardLeft}>
        <View style={[styles.cardIcon, { backgroundColor: iconBg }]}>
          <MaterialIcons name={icon as any} size={24} color={iconColor} />
        </View>
        <View>
          <Text style={styles.cardTitle}>{title}</Text>
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        </View>
      </View>
      <View style={styles.cardRight}>
        <Text style={styles.cardAmount}>{amount}</Text>
        <Text style={styles.cardDate}>Next: {date}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: 'rgba(246, 247, 248, 0.9)',
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#137fec',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  tabsContainer: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    backgroundColor: '#f6f7f8',
  },
  tabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    gap: 24,
  },
  tabButton: {
    paddingBottom: 12,
    marginRight: 24, // fallback for gap
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabButtonActive: {
    borderBottomColor: '#137fec',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  tabTextActive: {
    color: '#137fec',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    marginBottom: 16, // fallback for gap
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16, // fallback
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  badgeContainer: {
    backgroundColor: 'rgba(19, 127, 236, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: '#137fec',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardRight: {
    alignItems: 'flex-end',
  },
  cardAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 2,
  },
  cardDate: {
    fontSize: 12,
    color: '#64748b',
  },
  footerSummary: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingHorizontal: 24,
    paddingTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 10,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  footerLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  footerAmount: {
    fontSize: 32,
    fontWeight: '900',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  footerIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(19, 127, 236, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
