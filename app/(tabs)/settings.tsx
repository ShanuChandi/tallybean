import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';

export default function SettingsScreen() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.card}>
            {/* Currency */}
            <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(168,85,247,0.1)' }]}>
                <MaterialIcons name="payments" size={20} color="#a855f7" />
              </View>
              <Text style={styles.settingName}>Currency</Text>
              <Text style={styles.settingValue}>LKR</Text>
              <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
            </TouchableOpacity>
            
            <View style={styles.divider} />

            {/* Theme */}
            <View style={styles.settingRow}>
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(96,165,250,0.1)' }]}>
                <MaterialIcons name="dark-mode" size={20} color="#60a5fa" />
              </View>
              <Text style={styles.settingName}>Theme</Text>
              <Switch
                trackColor={{ false: '#e2e8f0', true: '#137fec' }}
                thumbColor="#fff"
                ios_backgroundColor="#e2e8f0"
                onValueChange={() => setIsDarkMode(!isDarkMode)}
                value={isDarkMode}
                style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
              />
            </View>

            <View style={styles.divider} />

            {/* Language */}
            <TouchableOpacity style={[styles.settingRow, styles.lastRow]} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: 'rgba(202,138,4,0.1)' }]}>
                <MaterialIcons name="language" size={20} color="#ca8a04" />
              </View>
              <Text style={styles.settingName}>Language</Text>
              <Text style={styles.settingValue}>English</Text>
              <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Support & About Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support & About</Text>
          <View style={styles.card}>
            {/* Help Center */}
            <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#f1f5f9' }]}>
                <MaterialIcons name="help" size={20} color="#475569" />
              </View>
              <Text style={styles.settingName}>Help Center</Text>
              <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Privacy Policy */}
            <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
              <View style={[styles.iconContainer, { backgroundColor: '#f1f5f9' }]}>
                <MaterialIcons name="policy" size={20} color="#475569" />
              </View>
              <Text style={styles.settingName}>Privacy Policy</Text>
              <MaterialIcons name="chevron-right" size={24} color="#cbd5e1" />
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* Version */}
            <View style={[styles.settingRow, styles.lastRow]}>
              <View style={[styles.iconContainer, { backgroundColor: '#f1f5f9' }]}>
                <MaterialIcons name="info" size={20} color="#475569" />
              </View>
              <Text style={styles.settingName}>Version</Text>
              <Text style={styles.versionText}>v1.0.2</Text>
            </View>
          </View>
        </View>

        {/* Padding for bottom nav */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0f172a',
    letterSpacing: -0.5,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginLeft: 56, // Align with text rather than icon
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  settingName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#0f172a',
  },
  settingValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    marginRight: 4,
  },
  versionText: {
    fontSize: 12,
    color: '#94a3b8',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
});
