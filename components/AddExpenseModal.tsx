import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, TextInput, ScrollView, Dimensions, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import AddCategoryModal from './AddCategoryModal';
import {
  CATEGORIES,
  COLOR_MAP,
  QUICK_SUGGESTIONS,
  type Category,
} from '../constants/dummyData';
import { theme } from '../constants/theme';

interface AddExpenseModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AddExpenseModal({ visible, onClose }: AddExpenseModalProps) {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>('qs-1');
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const suggestionsScrollRef = useRef<ScrollView>(null);
  // Stores actual rendered width of each suggestion chip after layout
  const chipWidthsRef = useRef<number[]>([]);

  const activeCategoryObj = categories.find(c => c.id === selectedCategory);
  const activeColorTheme = activeCategoryObj ? COLOR_MAP[activeCategoryObj.color].text : theme.colors.primary;
  
  // Reset form + reload categories from dummyData every time the modal opens
  useEffect(() => {
    if (visible) {
      setDescription('');
      setAmount('');
      setCategories(CATEGORIES);
      setSelectedCategory(null);
      setSelectedSuggestion('qs-1');
    }
  }, [visible]);

  useEffect(() => {
    if (selectedCategory) {
      const index = categories.findIndex(c => c.id === selectedCategory);
      if (index !== -1) {
        // Appx width of category button including gap is 60px
        const ITEM_WIDTH = 60; 
        const offset = (index * ITEM_WIDTH) - (SCREEN_WIDTH / 2) + (ITEM_WIDTH / 2) + 24;
        scrollRef.current?.scrollTo({ x: Math.max(0, offset), animated: true });
      }
    }
  }, [selectedCategory, categories.length]);

  /** Scroll the suggestions bar so chip at `index` is centred on screen */
  const scrollSuggestionToCenter = (index: number) => {
    const widths = chipWidthsRef.current;
    if (!widths[index]) return;
    // Sum widths of all chips before this one, plus the 8px gap between each
    const GAP = 8;
    const PADDING_LEFT = 24;
    let offsetBefore = PADDING_LEFT;
    for (let i = 0; i < index; i++) {
      offsetBefore += (widths[i] ?? 0) + GAP;
    }
    const chipCenter = offsetBefore + (widths[index] ?? 0) / 2;
    const scrollX = chipCenter - SCREEN_WIDTH / 2;
    suggestionsScrollRef.current?.scrollTo({ x: Math.max(0, scrollX), animated: true });
  };

  const handleKeyPress = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (key === 'backspace') {
      setAmount(prev => prev.slice(0, -1));
    } else if (key === '.') {
      if (!amount.includes('.')) {
        setAmount(prev => prev + key);
      }
    } else {
      setAmount(prev => prev + key);
    }
  };

  const clearAllAmount = () => {
    setAmount('');
  };

  const handleSuggestionPress = (suggestion: typeof QUICK_SUGGESTIONS[number], index: number) => {
    Haptics.selectionAsync();
    setDescription(suggestion.title);
    setAmount(suggestion.amount);
    setSelectedSuggestion(suggestion.id);
    if (suggestion.categoryId) {
      setSelectedCategory(suggestion.categoryId);
    }
    scrollSuggestionToCenter(index);
  };

  const handleDescriptionSubmit = () => {
    if (selectedSuggestion) {
      const matchItem = QUICK_SUGGESTIONS.find(s => s.id === selectedSuggestion);
      if (matchItem) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setDescription(matchItem.title);
        setAmount(matchItem.amount);
        if (matchItem.categoryId) {
          setSelectedCategory(matchItem.categoryId);
        }
        Keyboard.dismiss();
      }
    }
  };

  const handleDescriptionChange = (text: string) => {
    setDescription(text);
    
    const normalizedText = text.toLowerCase().trim();
    if (normalizedText.length > 0) {
      const matchIndex = QUICK_SUGGESTIONS.findIndex(s => s.title.toLowerCase().startsWith(normalizedText));
      
      if (matchIndex !== -1) {
        const matchItem = QUICK_SUGGESTIONS[matchIndex];
        setSelectedSuggestion(matchItem.id);
        if (matchItem.categoryId) {
          setSelectedCategory(matchItem.categoryId);
        }
        scrollSuggestionToCenter(matchIndex);
      } else {
        setSelectedSuggestion(null);
      }
    } else {
      setSelectedSuggestion(null);
    }
  };

  // Format amount with commas
  const formattedAmount = () => {
    if (!amount) return '0';
    const parts = amount.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableWithoutFeedback onPress={onClose}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>

        <View style={styles.bottomSheet}>
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Input Section */}
          <View style={styles.inputSection}>
            <Text style={styles.inputLabel}>What did you spend on?</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.textInput}
                placeholder="Coffee, Groceries, etc."
                placeholderTextColor="#94a3b8"
                value={description}
                onChangeText={handleDescriptionChange}
                onSubmitEditing={handleDescriptionSubmit}
                returnKeyType="done"
              />
              {description.length > 0 && (
                <TouchableOpacity onPress={() => setDescription('')} style={styles.clearIcon}>
                  <MaterialIcons name="cancel" size={20} color="#94a3b8" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Smart Suggestions */}
          <View style={styles.suggestionsContainer}>
            <ScrollView 
              ref={suggestionsScrollRef} 
              horizontal 
              showsHorizontalScrollIndicator={false} 
              contentContainerStyle={styles.suggestionsList}
              keyboardShouldPersistTaps="handled"
            >
              {QUICK_SUGGESTIONS.map((item, index) => {
                const isSelected = selectedSuggestion === item.id;
                const chipBg = isSelected && activeCategoryObj ? COLOR_MAP[activeCategoryObj.color].activeBg : (isSelected ? 'rgba(19, 127, 236, 0.1)' : '#f1f5f9');
                const chipBorder = isSelected && activeCategoryObj ? COLOR_MAP[activeCategoryObj.color].text : (isSelected ? 'rgba(19, 127, 236, 0.2)' : '#e2e8f0');
                const chipText = isSelected ? activeColorTheme : '#475569';

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[styles.suggestionChip, { backgroundColor: chipBg, borderColor: chipBorder }]}
                    onPress={() => handleSuggestionPress(item, index)}
                    activeOpacity={0.7}
                    onLayout={(e) => {
                      chipWidthsRef.current[index] = e.nativeEvent.layout.width;
                    }}
                  >
                    <Text style={[styles.suggestionText, { color: chipText }]}>
                      {item.title}  LKR {item.amount}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Amount Display */}
          <View style={styles.amountDisplayContainer}>
            <Text style={styles.amountLabel}>ENTER AMOUNT</Text>
            <View style={styles.amountValueContainer}>
              <Text style={[styles.currencySymbol, { color: activeColorTheme }]}>LKR</Text>
              <Text 
                style={styles.amountText}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {formattedAmount()}
              </Text>
            </View>
          </View>

          {/* Category Selection */}
          <View style={styles.categorySection}>
            <Text style={styles.categoryLabel}>SELECT CATEGORY</Text>
            <ScrollView ref={scrollRef} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
              {categories.map((cat) => {
                const isActive = selectedCategory === cat.id;
                const colors = COLOR_MAP[cat.color];
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryButton, 
                      { 
                        transform: [{ scale: isActive ? 1.15 : 1 }], 
                        opacity: selectedCategory && !isActive ? 0.75 : 1 
                      }
                    ]}
                    onPress={() => {
                        Haptics.selectionAsync();
                        setSelectedCategory(cat.id);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={[
                      styles.categoryIconWrapper,
                      { backgroundColor: isActive ? colors.activeBg : colors.bg }
                    ]}>
                      <MaterialIcons name={cat.icon as any} size={22} color={colors.text} />
                    </View>
                    <Text style={[
                      styles.categoryText,
                      isActive && { color: '#0f172a', fontWeight: '700' }
                    ]}>
                      {cat.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}
              
              <TouchableOpacity
                style={[styles.categoryButton, { opacity: selectedCategory ? 0.75 : 1 }]}
                onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setIsAddCategoryOpen(true);
                }}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.categoryIconWrapper,
                  { backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#cbd5e1', borderStyle: 'dashed' }
                ]}>
                  <MaterialIcons name="add" size={24} color="#64748b" />
                </View>
                <Text style={[styles.categoryText, { color: '#64748b' }]}>Add New</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Custom Numeric Keypad */}
          <View style={styles.keypadContainer}>
            {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['.', '0', 'backspace']].map((row, rowIndex) => (
              <View key={rowIndex} style={styles.keypadRow}>
                {row.map((key) => (
                  <TouchableOpacity
                    key={key}
                    style={styles.keypadButton}
                    onPressIn={() => handleKeyPress(key)}
                    onLongPress={key === 'backspace' ? clearAllAmount : undefined}
                    delayLongPress={300}
                    activeOpacity={0.7}
                  >
                    {key === 'backspace' ? (
                      <MaterialIcons name="backspace" size={28} color="#1e293b" />
                    ) : (
                      <Text style={styles.keypadButtonText}>{key}</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          {/* CTA Section */}
          <View style={styles.ctaContainer}>
            <TouchableOpacity 
              style={[
                styles.saveButton,
                { backgroundColor: activeColorTheme, shadowColor: activeColorTheme }
              ]} 
              activeOpacity={0.8}
              onPress={() => {
                  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  onClose();
              }}
            >
              <MaterialIcons name="check-circle" size={24} color="#fff" />
              <Text style={styles.saveButtonText}>Save Expense</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      <AddCategoryModal 
        visible={isAddCategoryOpen}
        onClose={() => setIsAddCategoryOpen(false)}
        onSave={(newCategory) => {
          // Cast the saved category to our shared Category type (compatible shape)
          setCategories(prev => [...prev, newCategory as Category]);
          setSelectedCategory(newCategory.id);
        }}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  bottomSheet: {
    backgroundColor: theme.colors.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: '96%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 20,
  },
  handleContainer: {
    height: 20,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#cbd5e1',
  },
  inputSection: {
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 12,
  },
  inputLabel: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    height: 48,
  },
  textInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textTitle,
  },
  clearIcon: {
    width: 48,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  suggestionsContainer: {
    paddingBottom: 12,
  },
  suggestionsList: {
    paddingHorizontal: 24,
    gap: 8,
  },
  suggestionChip: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  suggestionChipPrimary: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primaryBorder,
  },
  suggestionText: {
    color: theme.colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  suggestionTextPrimary: {
    color: theme.colors.primary,
  },
  amountDisplayContainer: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  amountLabel: {
    color: theme.colors.textLight,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 0,
  },
  amountValueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    maxWidth: '100%',
    paddingHorizontal: 16,
    gap: 8,
  },
  currencySymbol: {
    color: '#137fec',
    fontSize: 20,
    fontWeight: '700',
  },
  amountText: {
    color: '#0f172a',
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1,
    flexShrink: 1, 
  },
  keypadContainer: {
    backgroundColor: theme.colors.surfaceMuted,
    marginTop: 'auto',
  },
  keypadRow: {
    flexDirection: 'row',
  },
  keypadButton: {
    flex: 1,
    backgroundColor: theme.colors.background,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border,
  },
  keypadButtonText: {
    fontSize: 22,
    fontWeight: '600',
    color: theme.colors.textBody,
  },
  ctaContainer: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  saveButton: {
    width: '100%',
    height: 56,
    backgroundColor: '#137fec',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  categorySection: {
    paddingTop: 12,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderBottomWidth: 1,
    borderColor: '#f1f5f9',
  },
  categoryLabel: {
    paddingHorizontal: 24,
    color: '#64748b',
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  categoryList: {
    paddingHorizontal: 24,
    gap: 16,
    paddingTop: 6,
    paddingBottom: 16,
  },
  categoryButton: {
    alignItems: 'center',
    gap: 4,
  },
  categoryIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#475569',
  },
});
