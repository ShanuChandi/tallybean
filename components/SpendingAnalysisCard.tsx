import { MaterialIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Dimensions,
  Animated as RNAnimated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { BarChart } from "react-native-gifted-charts";
import Animated, {
  Extrapolation,
  interpolate,
  interpolateColor,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  formatLKR,
  getMonthlyBarData,
  getWeeklyBarData,
} from "../constants/dummyData";
import { theme } from "../constants/theme";
import AnimatedAmount from "./AnimatedAmount";

interface SpendingAnalysisCardProps {
  scrollY?: SharedValue<number>;
}

export default function SpendingAnalysisCard({
  scrollY,
}: SpendingAnalysisCardProps = {}) {
  const [currentDateOffset, setCurrentDateOffset] = useState<Date>(
    new Date("2026-03-16T00:00:00Z"),
  );
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");
  const slideAnim = useSharedValue(0);

  const currentBarData = useMemo(() => {
    return period === "weekly"
      ? getWeeklyBarData(currentDateOffset)
      : getMonthlyBarData(currentDateOffset);
  }, [currentDateOffset, period]);

  const totalChartWeeklySpend = useMemo(() => {
    return currentBarData.reduce(
      (sum: number, item: any) => sum + item.rawAmount,
      0,
    );
  }, [currentBarData]);

  const chartDateRangeText = useMemo(() => {
    if (currentBarData.length === 0) return "";
    if (period === "monthly") {
      return currentDateOffset.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    }
    const start = new Date(currentBarData[0].dateString!);
    const end = new Date(currentBarData[currentBarData.length - 1].dateString!);
    const formatOpts: Intl.DateTimeFormatOptions = {
      month: "short",
      day: "numeric",
    };
    return `${start.toLocaleDateString("en-US", formatOpts)} - ${end.toLocaleDateString("en-US", formatOpts)}`;
  }, [currentBarData, period, currentDateOffset]);

  const chartDataWithColors = useMemo(() => {
    const maxVal = Math.max(...currentBarData.map((d: any) => d.rawAmount));

    return currentBarData.map((item: any) => {
      const ratio = maxVal === 0 ? 0 : item.rawAmount / maxVal;
      let frontColor = theme.colors.primary;
      let gradientColor = theme.colors.primaryGradientStart;

      if (ratio > 0.75) {
        frontColor = "#ef4444";
        gradientColor = "#f87171";
      } else if (ratio > 0.5) {
        frontColor = "#f97316";
        gradientColor = "#fb923c";
      } else if (ratio > 0.25) {
        frontColor = "#eab308";
        gradientColor = "#fde047";
      }

      return {
        ...item,
        frontColor,
        gradientColor,
      };
    });
  }, [currentBarData]);

  const handlePrev = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentDateOffset((prev) => {
      const next = new Date(prev);
      if (period === "weekly") {
        next.setDate(next.getDate() - 7);
      } else {
        next.setMonth(next.getMonth() - 1);
      }
      return next;
    });
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentDateOffset((prev) => {
      const next = new Date(prev);
      if (period === "weekly") {
        next.setDate(next.getDate() + 7);
      } else {
        next.setMonth(next.getMonth() + 1);
      }
      return next;
    });
  };

  const handleSwitchPeriod = (newPeriod: "weekly" | "monthly") => {
    if (period === newPeriod) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPeriod(newPeriod);
    slideAnim.value = withTiming(newPeriod === "weekly" ? 0 : 72, {
      duration: 150,
    });
  };

  const AnimatedTooltip = ({ item, index }: { item: any; index: number }) => {
    const scaleAnim = useRef(new RNAnimated.Value(0.5)).current;
    const opacityAnim = useRef(new RNAnimated.Value(0)).current;

    useEffect(() => {
      RNAnimated.parallel([
        RNAnimated.spring(scaleAnim, {
          toValue: 1,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
        RNAnimated.timing(opacityAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }, [item]);

    const isFirst = index === 0;
    const isLast = index === currentBarData.length - 1;
    const shiftX = isFirst ? 24 : isLast ? -20 : 0;

    return (
      <RNAnimated.View
        style={[
          styles.tooltipContainer,
          {
            opacity: opacityAnim,
            transform: [
              { scale: scaleAnim },
              { translateY: 0 },
              { translateX: shiftX },
            ],
          },
        ]}
      >
        <Text style={styles.tooltipText}>{formatLKR(item.rawAmount)}</Text>
        <View
          style={[
            styles.tooltipPointer,
            { transform: [{ translateX: -shiftX }] },
          ]}
        />
      </RNAnimated.View>
    );
  };

  const { width: screenWidth } = Dimensions.get("window");
  // Total margin: 16 padding on screen edges * 2 = 32. 24 padding inside card bounds * 2 = 48. Total subtracted = 80.
  const chartOuterWidth = screenWidth - 80;

  const numBars = period === "weekly" ? 7 : 4;
  const barWidth = 22;

  // Mathematical flex-box-style spacing distribution
  // 1. We find the remaining empty horizontal space
  // 2. We divide perfectly by the number of bars.
  const exactSpacing = (chartOuterWidth - (numBars * barWidth + 20)) / numBars;
  const exactInitialSpacing = exactSpacing / 2;

  // -- UI-thread scroll-driven animations (Reanimated) --
  const defaultScrollY = useSharedValue(0);
  const sv = scrollY ?? defaultScrollY;

  const outerStyle = useAnimatedStyle(() => {
    const m = interpolate(sv.value, [0, 100], [16, 0], Extrapolation.CLAMP);
    return { paddingLeft: m, paddingRight: m };
  });

  const titleRowStyle = useAnimatedStyle(() => ({
    height: interpolate(sv.value, [0, 60], [20, 0], Extrapolation.CLAMP),
    opacity: interpolate(sv.value, [0, 40], [1, 0], Extrapolation.CLAMP),
    marginBottom: interpolate(sv.value, [0, 60], [16, 0], Extrapolation.CLAMP),
    overflow: "hidden" as const,
  }));

  const cardAnimStyle = useAnimatedStyle(() => ({
    paddingTop: interpolate(sv.value, [0, 100], [24, 12], Extrapolation.CLAMP),
    paddingBottom: interpolate(
      sv.value,
      [0, 100],
      [24, 12],
      Extrapolation.CLAMP,
    ),
    borderTopLeftRadius: interpolate(
      sv.value,
      [0, 100],
      [24, 0],
      Extrapolation.CLAMP,
    ),
    borderTopRightRadius: interpolate(
      sv.value,
      [0, 100],
      [24, 0],
      Extrapolation.CLAMP,
    ),
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: interpolateColor(
      sv.value,
      [0, 100],
      [theme.colors.surface, theme.colors.background],
    ),
    elevation: interpolate(sv.value, [0, 20], [1, 0], Extrapolation.CLAMP),
  }));

  const headerMarginStyle = useAnimatedStyle(() => ({
    marginBottom: interpolate(sv.value, [0, 100], [24, 8], Extrapolation.CLAMP),
  }));

  const chartAreaStyle = useAnimatedStyle(() => ({
    height: interpolate(sv.value, [0, 100], [200, 0], Extrapolation.CLAMP),
    opacity: interpolate(sv.value, [0, 40], [1, 0], Extrapolation.CLAMP),
    overflow: "hidden" as const,
  }));

  const miniSquaresAnimStyle = useAnimatedStyle(() => ({
    height: interpolate(sv.value, [0, 100], [0, 40], Extrapolation.CLAMP),
    opacity: interpolate(sv.value, [60, 100], [0, 1], Extrapolation.CLAMP),
    overflow: "hidden" as const,
  }));

  const footerMarginStyle = useAnimatedStyle(() => ({
    marginTop: interpolate(sv.value, [0, 100], [24, 8], Extrapolation.CLAMP),
  }));

  const slideIndicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: slideAnim.value }],
  }));

  const renderMiniSquares = () => {
    return (
      <Animated.View
        style={[
          {
            flexDirection: "row",
            justifyContent: "space-evenly",
            width: "100%",
          },
          miniSquaresAnimStyle,
        ]}
      >
        {chartDataWithColors.map((item: any, idx) => {
          let shortLabel = "";
          if (period === "monthly") {
            shortLabel = item.label ? item.label.replace("Week ", "W") : "";
          } else {
            const d = new Date(item.dateString);
            shortLabel = ["S", "M", "T", "W", "T", "F", "S"][d.getDay()];
          }
          return (
            <View
              key={idx}
              style={{
                alignItems: "center",
                justifyContent: "flex-end",
                paddingBottom: 4,
              }}
            >
              <View
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 4,
                  backgroundColor: item.frontColor,
                }}
              />
              <Text
                style={{
                  fontSize: 10,
                  color: theme.colors.textMuted,
                  marginTop: 4,
                  fontWeight: "700",
                }}
              >
                {shortLabel}
              </Text>
            </View>
          );
        })}
      </Animated.View>
    );
  };

  return (
    <Animated.View style={[styles.section, outerStyle]}>
      <Animated.View style={[styles.sectionHeader, titleRowStyle]}>
        <Text style={styles.sectionTitle}>SPENDING ANALYSIS</Text>
      </Animated.View>

      <Animated.View style={[styles.chartCard, { zIndex: 1 }, cardAnimStyle]}>
        {/* Header Block Always Remains Visible */}
        <Animated.View
          style={[
            styles.chartHeader,
            { zIndex: 2, elevation: 2 },
            headerMarginStyle,
          ]}
        >
          <View>
            <Text style={styles.chartDateRange}>{chartDateRangeText}</Text>
            <Text style={styles.chartSubtitle}>Total Spending</Text>
          </View>
          <AnimatedAmount
            amount={totalChartWeeklySpend}
            style={styles.chartTotalAmount}
          />
        </Animated.View>

        {/* Dynamic Main Chart that Collapses completely on user scroll */}
        <Animated.View
          style={[
            {
              width: "100%",
              alignItems: "center",
              zIndex: 9999,
              elevation: 9999,
              paddingTop: 8,
            },
            chartAreaStyle,
          ]}
        >
          <BarChart
            key={`${period}-${currentDateOffset.toISOString()}`}
            data={chartDataWithColors}
            width={chartOuterWidth}
            disableScroll
            barWidth={barWidth}
            spacing={exactSpacing}
            initialSpacing={exactInitialSpacing}
            endSpacing={exactInitialSpacing}
            hideRules
            hideYAxisText
            yAxisThickness={0}
            xAxisThickness={0}
            noOfSections={3}
            maxValue={120}
            height={160}
            barBorderRadius={4}
            showGradient
            xAxisLabelTextStyle={{
              color: theme.colors.textLight,
              fontSize: 12,
              fontWeight: "700",
            }}
            isAnimated
            animationDuration={300}
            renderTooltip={(item: any, index: number) => (
              <AnimatedTooltip item={item} index={index} />
            )}
            autoCenterTooltip
          />
        </Animated.View>

        {/* Dynamic Mini Map */}
        {renderMiniSquares()}

        <Animated.View style={[styles.chartFooter, footerMarginStyle]}>
          <TouchableOpacity onPress={handlePrev} style={styles.navButton}>
            <MaterialIcons
              name="chevron-left"
              size={24}
              color={theme.colors.textLight}
            />
            <Text style={styles.navButtonText}>
              {period === "weekly" ? "Prev week" : "Prev month"}
            </Text>
          </TouchableOpacity>

          <View style={styles.segmentedControl}>
            <Animated.View
              style={[styles.segmentActiveBackground, slideIndicatorStyle]}
            />

            <TouchableOpacity
              onPress={() => handleSwitchPeriod("weekly")}
              style={styles.segmentButton}
            >
              <Text
                style={
                  period === "weekly"
                    ? styles.segmentTextActive
                    : styles.segmentTextInactive
                }
              >
                Weekly
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleSwitchPeriod("monthly")}
              style={styles.segmentButton}
            >
              <Text
                style={
                  period === "monthly"
                    ? styles.segmentTextActive
                    : styles.segmentTextInactive
                }
              >
                Monthly
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={handleNext} style={styles.navButton}>
            <MaterialIcons
              name="chevron-right"
              size={24}
              color={theme.colors.textLight}
            />
            <Text style={styles.navButtonText}>
              {period === "weekly" ? "Next week" : "Next month"}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 0,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  segmentedControl: {
    flexDirection: "row",
    backgroundColor: theme.colors.border,
    borderRadius: 8,
    padding: 4,
    position: "relative",
    width: 154,
  },
  segmentActiveBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.colors.surface,
    borderRadius: 6,
    width: 70, // Exactly half minus internal padding
    top: 4,
    left: 4,
    bottom: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 4,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1, // Ensures text renders directly over the slider background
  },
  segmentTextActive: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.textTitle,
  },
  segmentTextInactive: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.textMuted,
  },
  chartCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
    padding: 24,
    paddingTop: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: theme.colors.borderLight,
    alignItems: "center",
    zIndex: 100,
    overflow: "visible",
  },
  chartHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  chartDateRange: {
    fontSize: 14,
    fontWeight: "700",
    color: theme.colors.textTitle,
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 12,
    color: theme.colors.textMuted,
    fontWeight: "500",
  },
  chartTotalAmount: {
    fontSize: 24,
    fontWeight: "800",
    color: theme.colors.textTitle,
  },
  chartFooter: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
  },
  navButton: {
    alignItems: "center",
    gap: 4,
  },
  navButtonText: {
    fontSize: 11,
    color: theme.colors.textMuted,
    fontWeight: "500",
  },
  tooltipContainer: {
    backgroundColor: theme.colors.cardDark,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: theme.colors.cardDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 999,
  },
  tooltipText: {
    color: theme.colors.textInverse,
    fontSize: 12,
    fontWeight: "800",
  },
  tooltipPointer: {
    position: "absolute",
    bottom: -4,
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 6,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: theme.colors.cardDark,
  },
});
