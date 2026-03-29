import { MaterialIcons } from "@expo/vector-icons";
import React, { useMemo, useState, useRef, useEffect } from "react";
import {
  Dimensions,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  SharedValue,
  useAnimatedReaction,
  runOnJS,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from 'expo-haptics';
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { SafeAreaView } from "react-native-safe-area-context";
import SpendingAnalysisCard from "../../components/SpendingAnalysisCard";
import {
  CATEGORIES,
  formatLKR,
  getExpensesGroupedByDate,
  type Expense,
} from "../../constants/dummyData";
import { theme } from "../../constants/theme";

// ─── Category filter pills: "All" + every category from dummyData ──
const FILTER_PILLS = [
  { id: "all", title: "All" },
  ...CATEGORIES.map((c) => ({ id: c.id, title: c.title })),
];

// Pre-build the grouped list once (it never mutates in demo mode)
const GROUPED_EXPENSES = getExpensesGroupedByDate();

let currentlyOpenSwipeable: any = null;

const closeOpenSwipeable = () => {
  if (currentlyOpenSwipeable) {
    currentlyOpenSwipeable.close();
    currentlyOpenSwipeable = null;
  }
};

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function HistoryScreen() {
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const searchInputRef = useRef<TextInput>(null);
  
  const categoryScrollRef = useRef<ScrollView>(null);
  const pillWidthsRef = useRef<number[]>([]);

  const scrollPillToCenter = (index: number) => {
    const widths = pillWidthsRef.current;
    if (!widths[index]) return;

    const GAP = 8;
    const PADDING_LEFT = 16;
    let offsetBefore = PADDING_LEFT;
    for (let i = 0; i < index; i++) {
        offsetBefore += (widths[i] ?? 0) + GAP;
    }
    const chipCenter = offsetBefore + (widths[index] ?? 0) / 2;
    const scrollX = chipCenter - SCREEN_WIDTH / 2;
    categoryScrollRef.current?.scrollTo({ x: Math.max(0, scrollX), animated: true });
  };

  useEffect(() => {
    const activeIndex = FILTER_PILLS.findIndex(p => p.id === activeFilter);
    if (activeIndex !== -1) {
        scrollPillToCenter(activeIndex);
    }
  }, [activeFilter]);

  const handleSearchFocus = () => {
    setIsSearching(true);
  };

  const handleSearchCancel = () => {
    Keyboard.dismiss();
    setIsSearching(false);
    setSearchQuery("");
  };

  // Reliably focus the TextInput after mount completes
  useEffect(() => {
    if (isSearching) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isSearching]);

  const scrollY = useSharedValue(0);
  const searchAnim = useSharedValue(0);

  useEffect(() => {
    searchAnim.value = withTiming(isSearching ? 1 : 0, { duration: 250 });
  }, [isSearching]);

  const mainContentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(searchAnim.value, [0, 1], [1, 0]),
    transform: [{ scale: interpolate(searchAnim.value, [0, 1], [1, 0.96]) }]
  }));

  const searchOverlayStyle = useAnimatedStyle(() => ({
    opacity: searchAnim.value,
    transform: [{ translateY: interpolate(searchAnim.value, [0, 1], [20, 0]) }],
    zIndex: isSearching ? 10 : -10,
  }));

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // -- Scroll Animations (UI-thread via Reanimated) --
  const searchBarStyle = useAnimatedStyle(() => ({
    height: interpolate(scrollY.value, [0, 60], [42, 0], Extrapolation.CLAMP),
    opacity: interpolate(scrollY.value, [0, 40], [1, 0], Extrapolation.CLAMP),
    marginBottom: interpolate(
      scrollY.value,
      [0, 60],
      [16, 0],
      Extrapolation.CLAMP,
    ),
    overflow: "hidden" as const,
  }));

  const miniSearchStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [40, 60], [0, 1], Extrapolation.CLAMP),
    overflow: "hidden" as const,
  }));

  // Category Compression
  const categoryPadStyle = useAnimatedStyle(() => {
    const pad = interpolate(
      scrollY.value,
      [0, 60],
      [16, 4],
      Extrapolation.CLAMP,
    );
    return { paddingTop: pad, paddingBottom: pad };
  });


  // ── Filtered groups ────────────────────────────────────────────
  const filteredGroups = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return GROUPED_EXPENSES.map((group) => {
      const expenses = group.expenses.filter((exp) => {
        const categoryMatch =
          activeFilter === "all" || exp.categoryId === activeFilter;
        const searchMatch =
          !q ||
          exp.title.toLowerCase().includes(q) ||
          exp.note?.toLowerCase().includes(q);
        return categoryMatch && searchMatch;
      });
      return { ...group, expenses };
    }).filter((group) => group.expenses.length > 0);
  }, [activeFilter, searchQuery]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.headerContainer}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>History</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
        {/* Mini search icon — hidden when search mode is active */}
        {!isSearching && (
          <Animated.View style={miniSearchStyle}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setIsSearching(true)}
            >
              <MaterialIcons
                name="search"
                size={20}
                color={theme.colors.textBody}
              />
            </TouchableOpacity>
          </Animated.View>
        )}
            <TouchableOpacity style={styles.iconButton}>
              <MaterialIcons
                name="filter-list"
                size={24}
                color={theme.colors.textBody}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Search Bar */}
        {isSearching ? (
          // Searching: real interactive TextInput in a plain View (no Reanimated interference)
          <View style={[styles.searchContainer, { height: 42, marginBottom: 12 }]}>
            <MaterialIcons name="search" size={20} color={theme.colors.primary} style={styles.searchIcon} />
            <TextInput
              ref={searchInputRef}
              style={styles.searchInput}
              placeholder="Search transactions..."
              placeholderTextColor={theme.colors.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
              onSubmitEditing={Keyboard.dismiss}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPressIn={() => setSearchQuery("")} style={styles.clearSearch}>
                <MaterialIcons name="cancel" size={18} color={theme.colors.textLight} />
              </TouchableOpacity>
            )}
            <TouchableOpacity onPressIn={handleSearchCancel} style={styles.searchCancelBtn}>
              <Text style={styles.searchCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        ) : (
          // Not searching: collapse-animated bar; tap activates search mode (no direct focus)
          <Pressable
            onPress={() => setIsSearching(true)}
          >
            <Animated.View style={[styles.searchContainer, searchBarStyle]} pointerEvents="none">
              <MaterialIcons name="search" size={20} color={theme.colors.textLight} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search transactions..."
                placeholderTextColor={theme.colors.textMuted}
                value={searchQuery}
                editable={false}
              />
            </Animated.View>
          </Pressable>
        )}

        {/* Category Filter Pills */}
        <Animated.View style={categoryPadStyle}>
          <ScrollView
            ref={categoryScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          >
            {FILTER_PILLS.map((pill, index) => (
              <TouchableOpacity
                key={pill.id}
                onPress={() => setActiveFilter(pill.id)}
                onLayout={(e) => {
                  pillWidthsRef.current[index] = e.nativeEvent.layout.width;
                }}
              >
                <View
                  style={[
                    styles.categoryPill,
                    activeFilter === pill.id
                      ? styles.categoryPillActive
                      : styles.categoryPillInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryPillText,
                      activeFilter === pill.id
                        ? styles.categoryPillTextActive
                        : styles.categoryPillTextInactive,
                    ]}
                  >
                    {pill.title}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      </View>

      {/* ── Content area — smooth transitions via stacking ── */}
      <View style={{ flex: 1 }}>
        <Animated.View style={[{ flex: 1 }, mainContentStyle]} pointerEvents={isSearching ? "none" : "auto"}>
          <Animated.ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            onScrollBeginDrag={closeOpenSwipeable}
            stickyHeaderIndices={[0]}
          >
            {/* Index 0: Sticky Header */}
            <View style={{ backgroundColor: theme.colors.background, paddingTop: 4 }}>
              <SpendingAnalysisCard scrollY={scrollY} />
            </View>

            {/* Transaction Groups */}
            {filteredGroups.length === 0 ? (
              <View style={[styles.emptyState, { paddingHorizontal: 16 }]}>
                <MaterialIcons name="search-off" size={48} color={theme.colors.border} />
                <Text style={styles.emptyText}>No transactions found</Text>
              </View>
            ) : (
              filteredGroups.map((group) => (
                <View key={group.date} style={{ paddingHorizontal: 16 }}>
                  <TransactionGroup title={group.label}>
                    {group.expenses.map((exp) => (
                      <TransactionItem key={exp.id} expense={exp} />
                    ))}
                  </TransactionGroup>
                </View>
              ))
            )}

            <View style={{ height: 120 }} />
          </Animated.ScrollView>
        </Animated.View>

        <Animated.View 
          pointerEvents={isSearching ? "auto" : "none"}
          style={[StyleSheet.absoluteFillObject, { backgroundColor: theme.colors.background }, searchOverlayStyle]}
        >
          <FlatList
            data={isSearching ? filteredGroups.flatMap(g => g.expenses) : []}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            onScrollBeginDrag={Keyboard.dismiss}
            contentContainerStyle={styles.searchResultsList}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <MaterialIcons name="search-off" size={48} color={theme.colors.border} />
                <Text style={styles.emptyText}>
                  {searchQuery.length > 0 ? "No results found" : "Type to search"}
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={{ paddingHorizontal: 16, marginBottom: 8 }}>
                <TransactionItem expense={item} />
              </View>
            )}
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

// ─── Sub-components ───────────────────────────────────────────────

function TransactionGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.transactionGroup}>
      <Text style={styles.groupTitle}>{title}</Text>
      <View style={styles.groupContent}>{children}</View>
    </View>
  );
}

const BTN_SIZE = 54;
const BTN_GAP = 10;
const EDGE_GAP = 10;
const ACTIONS_TOTAL = EDGE_GAP * 2 + BTN_SIZE * 2 + BTN_GAP; // 148
const DELETE_REVEAL = EDGE_GAP + BTN_SIZE; // 64 — drag to fully pop delete

function ActionDrawer({ drag, onEdit, onDelete }: { drag: SharedValue<number>, onEdit: () => void, onDelete: () => void }) {
  const triggerFired = React.useRef(false);

  useAnimatedReaction(
    () => drag.value,
    (val) => {
      if (val <= -(ACTIONS_TOTAL + 60) && !triggerFired.current) {
        triggerFired.current = true;
        runOnJS(Haptics.notificationAsync)(Haptics.NotificationFeedbackType.Error);
        runOnJS(onDelete)();
      } else if (val > -(ACTIONS_TOTAL + 20)) {
        triggerFired.current = false;
      }
    }
  );

  // Delete scales in first as swipe starts
  const deleteStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(drag.value, [-DELETE_REVEAL, -DELETE_REVEAL * 0.4, 0], [1, 0.6, 0], Extrapolation.CLAMP) }],
  }));

  // Edit scales in second once delete is fully visible
  const editStyle = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(drag.value, [-ACTIONS_TOTAL, -DELETE_REVEAL, -DELETE_REVEAL * 0.8], [1, 0.2, 0], Extrapolation.CLAMP) }],
  }));

  return (
    <View style={styles.actionsRow}>
      {/* Edit — reveals second (left position) */}
      <Animated.View style={[styles.actionBtn, { backgroundColor: '#FF9500' }, editStyle]}>
        <TouchableOpacity onPress={onEdit} style={styles.actionBtnTouch}>
          <MaterialIcons name="edit" size={22} color="#FFF" />
        </TouchableOpacity>
      </Animated.View>

      {/* Delete — reveals first (right position) */}
      <Animated.View style={[styles.actionBtn, { backgroundColor: '#FF3B30' }, deleteStyle]}>
        <TouchableOpacity onPress={onDelete} style={styles.actionBtnTouch}>
          <MaterialIcons name="delete-outline" size={22} color="#FFF" />
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

function TransactionItem({ expense }: { expense: Expense }) {
  const cat = CATEGORIES.find((c) => c.id === expense.categoryId);
  const swipeableRef = React.useRef<any>(null);

  const handleWillOpen = () => {
    if (currentlyOpenSwipeable && currentlyOpenSwipeable !== swipeableRef.current) {
      currentlyOpenSwipeable.close();
    }
    currentlyOpenSwipeable = swipeableRef.current;
  };

  const renderRightActions = (_prog: SharedValue<number>, drag: SharedValue<number>) => {
    return (
      <ActionDrawer
        drag={drag}
        onEdit={() => { swipeableRef.current?.close(); }}
        onDelete={() => { swipeableRef.current?.close(); }}
      />
    );
  };

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      friction={1}
      rightThreshold={20}
      overshootFriction={4}
      onSwipeableWillOpen={handleWillOpen}
      onSwipeableClose={() => {
        if (currentlyOpenSwipeable === swipeableRef.current) {
          currentlyOpenSwipeable = null;
        }
      }}
    >
      <Pressable
        style={styles.transactionItem}
        onPress={() => {
          // Only close OTHER swipeables — not this one (avoids swipe→press race)
          if (currentlyOpenSwipeable && currentlyOpenSwipeable !== swipeableRef.current) {
            closeOpenSwipeable();
          }
        }}
      >
        <View style={styles.transactionLeft}>
          <View
            style={[styles.transactionIcon, { backgroundColor: expense.iconBg }]}
          >
            <MaterialIcons
              name={expense.icon as any}
              size={24}
              color={expense.iconColor}
            />
          </View>
          <View>
            <Text style={styles.transactionTitle}>{expense.title}</Text>
            <Text style={styles.transactionSubtitle}>
              {expense.timeLabel}
              {cat ? ` • ${cat.title}` : ""}
            </Text>
          </View>
        </View>
        <Text style={styles.transactionAmount}>{formatLKR(expense.amount)}</Text>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

// ─── Styles ───────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  headerContainer: {
    backgroundColor: theme.colors.background,
    paddingTop: 16,
    paddingBottom: 8,
    zIndex: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: theme.colors.textTitle,
    letterSpacing: -0.5,
  },
  iconButton: {
    padding: 8,
    backgroundColor: theme.colors.border,
    borderRadius: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.border,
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
    color: theme.colors.textTitle,
  },
  clearSearch: {
    padding: 4,
  },
  categoryScroll: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
  },
  categoryPill: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryPillActive: {
    backgroundColor: theme.colors.primaryLight,
    borderColor: theme.colors.primaryBorder,
  },
  categoryPillInactive: {
    backgroundColor: theme.colors.surfaceMuted,
    borderColor: theme.colors.border,
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: "600",
  },
  categoryPillTextActive: {
    color: theme.colors.primary,
  },
  categoryPillTextInactive: {
    color: "#475569",
  },
  content: {
    paddingBottom: 24,
    minHeight: Dimensions.get("window").height,
  },
  transactionGroup: {
    // marginBottom: 12,
  },
  groupTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
    marginTop: 24,
    paddingHorizontal: 4,
  },
  groupContent: {
    gap: 12,
  },
  transactionItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: theme.colors.surface,
    padding: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
  },
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    flex: 1,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 4,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: theme.colors.textTitle,
    marginBottom: 4,
  },
  transactionSubtitle: {
    fontSize: 12,
    color: theme.colors.textMuted,
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: "bold",
    color: theme.colors.textTitle,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: theme.colors.textLight,
    fontWeight: "500",
  },
  // ── Circular swipe actions ──
  actionsRow: {
    width: ACTIONS_TOTAL,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    gap: BTN_GAP,
    paddingHorizontal: EDGE_GAP,
    height: "100%",
  },
  actionBtn: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  actionBtnTouch: {
    width: BTN_SIZE,
    height: BTN_SIZE,
    borderRadius: BTN_SIZE / 2,
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
  // ── Search overlay ──
  searchOverlay: {
    position: "absolute" as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.background,
    zIndex: 999,
  },
  searchOverlayBar: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  searchCancelBtn: {
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  searchCancelText: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: theme.colors.primary,
  },
  searchResultsList: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 120,
  },
});
