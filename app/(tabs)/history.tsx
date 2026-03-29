import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { BarChart } from 'react-native-gifted-charts';

export default function HistoryScreen() {
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Food', 'Transport', 'Shopping', 'Health'];

  const barData = [
    { value: 60, label: 'M', frontColor: '#137fec' },
    { value: 45, label: 'T', frontColor: '#137fec' },
    { value: 30, label: 'W', frontColor: '#137fec' },
    { 
      value: 85, 
      label: 'T', 
      frontColor: '#137fec', 
      labelTextStyle: { color: '#137fec', fontWeight: 'bold' } 
    },
    { value: 55, label: 'F', frontColor: '#137fec' },
    { value: 70, label: 'S', frontColor: '#137fec' },
    { value: 40, label: 'S', frontColor: '#137fec' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>History</Text>
          <TouchableOpacity style={styles.iconButton}>
            <MaterialIcons name="filter-list" size={24} color="#334155" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <MaterialIcons name="search" size={20} color="#94a3b8" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search transactions..."
            placeholderTextColor="#64748b"
          />
        </View>

        {/* Categories Pill Scroll */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
          {categories.map((cat, index) => (
            <TouchableOpacity 
              key={index}
              style={[
                styles.categoryPill,
                activeCategory === cat ? styles.categoryPillActive : styles.categoryPillInactive
              ]}
              onPress={() => setActiveCategory(cat)}
            >
              <Text 
                style={[
                  styles.categoryPillText,
                  activeCategory === cat ? styles.categoryPillTextActive : styles.categoryPillTextInactive
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Weekly Spending Chart */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>SPENDING ANALYSIS</Text>
            <View style={styles.segmentedControl}>
              <View style={styles.segmentActive}>
                <Text style={styles.segmentTextActive}>Weekly</Text>
              </View>
              <View style={styles.segmentInactive}>
                <Text style={styles.segmentTextInactive}>Monthly</Text>
              </View>
            </View>
          </View>
          
          <View style={styles.chartCard}>
            <BarChart
              data={barData}
              barWidth={18}
              spacing={20}
              roundedTop
              hideRules
              hideYAxisText
              yAxisThickness={0}
              xAxisThickness={0}
              initialSpacing={10}
              noOfSections={3}
              maxValue={100}
              height={140}
              barBorderRadius={4}
              frontColor="#137fec"
              xAxisLabelTextStyle={{ color: '#94a3b8', fontSize: 10, fontWeight: 'medium' }}
              isAnimated
            />
          </View>
        </View>

        {/* Today Group */}
        <TransactionGroup title="Today">
          <TransactionItem
            title="Starbucks"
            subtitle="08:45 AM • Breakfast"
            amount="LKR 850"
            icon="local-cafe"
            iconColor="#ea580c"
            iconBg="#ffedd5"
          />
          <TransactionItem
            title="Uber Ride"
            subtitle="02:30 PM • Transport"
            amount="LKR 1,200"
            icon="directions-car"
            iconColor="#2563eb"
            iconBg="#dbeafe"
          />
        </TransactionGroup>

        {/* Yesterday Group */}
        <TransactionGroup title="Yesterday">
          <TransactionItem
            title="ZARA Fashion"
            subtitle="06:15 PM • Shopping"
            amount="LKR 14,500"
            icon="shopping-bag"
            iconColor="#9333ea"
            iconBg="#f3e8ff"
          />
          <TransactionItem
            title="Keells Super"
            subtitle="11:00 AM • Groceries"
            amount="LKR 5,340"
            icon="shopping-cart"
            iconColor="#16a34a"
            iconBg="#dcfce7"
          />
        </TransactionGroup>

        {/* October 24 Group */}
        <TransactionGroup title="October 24">
          <TransactionItem
            title="Pharmacy"
            subtitle="09:20 AM • Health"
            amount="LKR 2,100"
            icon="medical-services"
            iconColor="#dc2626"
            iconBg="#fee2e2"
          />
        </TransactionGroup>
        
        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function TransactionGroup({ title, children }: any) {
  return (
    <View style={styles.transactionGroup}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={styles.groupContent}>
        {children}
      </View>
    </View>
  );
}

function TransactionItem({ title, subtitle, amount, icon, iconColor, iconBg }: any) {
  return (
    <View style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <View style={[styles.transactionIcon, { backgroundColor: iconBg }]}>
          <MaterialIcons name={icon as any} size={24} color={iconColor} />
        </View>
        <View>
          <Text style={styles.transactionTitle}>{title}</Text>
          <Text style={styles.transactionSubtitle}>{subtitle}</Text>
        </View>
      </View>
      <Text style={styles.transactionAmount}>{amount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  headerContainer: {
    backgroundColor: 'rgba(246, 247, 248, 0.9)',
    paddingTop: 16,
    paddingBottom: 8,
    zIndex: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  iconButton: {
    padding: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e2e8f0',
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
  },
  categoryScroll: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 8, // fallback for gap
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryPillActive: {
    backgroundColor: '#137fec',
  },
  categoryPillInactive: {
    backgroundColor: '#e2e8f0',
  },
  categoryPillText: {
    fontSize: 14,
    fontWeight: '500',
  },
  categoryPillTextActive: {
    color: '#fff',
  },
  categoryPillTextInactive: {
    color: '#475569',
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    padding: 4,
  },
  segmentActive: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentInactive: {
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  segmentTextActive: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0f172a',
  },
  segmentTextInactive: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  transactionGroup: {
    marginBottom: 24,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  groupContent: {
    gap: 12,
  },
  transactionItem: {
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
    marginBottom: 12, // fallback for gap
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16, // fallback
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 4,
  },
  transactionSubtitle: {
    fontSize: 12,
    color: '#64748b',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
});
