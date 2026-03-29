import React, { useState } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, ScrollView, KeyboardAvoidingView, Platform, TouchableWithoutFeedback } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface AddCategoryModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (category: { id: string; title: string; icon: string; color: string }) => void;
}

const ICONS = [
  'restaurant', 'local-cafe', 'fastfood', 'local-bar',
  'directions-car', 'flight', 'local-gas-station', 'directions-bus',
  'shopping-bag', 'shopping-cart', 'storefront', 'redeem',
  'medical-services', 'favorite', 'fitness-center', 'spa',
  'lightbulb', 'home', 'phone-iphone', 'wifi',
  'sports-esports', 'movie', 'monetization-on', 'school'
];

export const AVAILABLE_COLORS = [
  'red', 'orange', 'amber', 'emerald', 'teal', 'blue', 'indigo', 'purple', 'pink', 'rose'
];

export const COLOR_MAP: Record<string, { bg: string; text: string; activeBg: string }> = {
  red: { bg: '#fee2e2', text: '#ef4444', activeBg: '#fecaca' },
  orange: { bg: '#ffedd5', text: '#f97316', activeBg: '#fed7aa' },
  amber: { bg: '#fef3c7', text: '#f59e0b', activeBg: '#fde68a' },
  emerald: { bg: '#d1fae5', text: '#10b981', activeBg: '#a7f3d0' },
  teal: { bg: '#ccfbf1', text: '#14b8a6', activeBg: '#99f6e4' },
  blue: { bg: '#dbeafe', text: '#3b82f6', activeBg: '#bfdbfe' },
  indigo: { bg: '#e0e7ff', text: '#6366f1', activeBg: '#c7d2fe' },
  purple: { bg: '#f3e8ff', text: '#a855f7', activeBg: '#e9d5ff' },
  pink: { bg: '#fce7f3', text: '#ec4899', activeBg: '#fbcfe8' },
  rose: { bg: '#ffe4e6', text: '#f43f5e', activeBg: '#fecdd3' },
};

export default function AddCategoryModal({ visible, onClose, onSave }: AddCategoryModalProps) {
  const [title, setTitle] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('sports-esports');
  const [selectedColor, setSelectedColor] = useState('indigo');

  const handleSave = () => {
    if (!title.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSave({
      id: Date.now().toString(),
      title: title.trim(),
      icon: selectedIcon,
      color: selectedColor
    });
    
    // Reset modal state
    setTitle('');
    setSelectedIcon('sports-esports');
    setSelectedColor('indigo');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>New Category</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color="#64748b" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* Title Input */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>CATEGORY NAME</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.textInput}
                  placeholder="e.g. Gaming, Subscriptions..."
                  placeholderTextColor="#94a3b8"
                  value={title}
                  onChangeText={setTitle}
                  maxLength={16}
                />
              </View>
            </View>

            {/* Color Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>SELECT COLOR</Text>
              <View style={styles.colorGrid}>
                {AVAILABLE_COLORS.map(color => {
                  const isActive = selectedColor === color;
                  return (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorCircle,
                        { backgroundColor: COLOR_MAP[color].text },
                        isActive && styles.colorCircleActive
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setSelectedColor(color);
                      }}
                      activeOpacity={0.8}
                    >
                      {isActive && <MaterialIcons name="check" size={18} color="#fff" />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Icon Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>SELECT ICON</Text>
              <View style={styles.iconGrid}>
                {ICONS.map(icon => {
                  const isActive = selectedIcon === icon;
                  return (
                    <TouchableOpacity
                      key={icon}
                      style={[
                        styles.iconWrapper,
                        { backgroundColor: isActive ? COLOR_MAP[selectedColor].activeBg : '#f1f5f9' },
                        isActive && { borderWidth: 2, borderColor: COLOR_MAP[selectedColor].text }
                      ]}
                      onPress={() => {
                        Haptics.selectionAsync();
                        setSelectedIcon(icon);
                      }}
                      activeOpacity={0.6}
                    >
                      <MaterialIcons 
                        name={icon as any} 
                        size={28} 
                        color={isActive ? COLOR_MAP[selectedColor].text : '#94a3b8'} 
                      />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity 
              style={[
                styles.saveButton, 
                { backgroundColor: title.trim() ? COLOR_MAP[selectedColor].text : '#cbd5e1' }
              ]}
              onPress={handleSave}
              activeOpacity={0.8}
              disabled={!title.trim()}
            >
              <Text style={styles.saveButtonText}>Create Category</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
  },
  content: {
    backgroundColor: '#fff',
    borderRadius: 24,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: '#f1f5f9',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  inputContainer: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  colorCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorCircleActive: {
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderColor: '#f1f5f9',
    backgroundColor: '#fff',
  },
  saveButton: {
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
