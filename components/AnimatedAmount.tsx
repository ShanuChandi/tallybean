import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, StyleProp, TextStyle } from 'react-native';

interface AnimatedAmountProps {
  amount: number;
  prefix?: string;
  style?: StyleProp<TextStyle>;
}

const AnimatedDigit = ({ 
  digit, 
  textStyle, 
  lineHeight 
}: { 
  digit: string; 
  textStyle: any; 
  lineHeight: number; 
}) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  // On mount or when the digit changes, we slide the wheel to the target value
  useEffect(() => {
    const num = parseInt(digit, 10);
    if (!isNaN(num)) {
      Animated.spring(animatedValue, {
        toValue: num * -lineHeight,
        useNativeDriver: true,
        tension: 60, // Bouncy Tumbler Effect
        friction: 8,
      }).start();
    }
  }, [digit, lineHeight]);

  // If the character is a comma or decimal point, it doesn't spin
  if (isNaN(parseInt(digit, 10))) {
    return (
      <View style={{ height: lineHeight, justifyContent: 'center' }}>
        <Text style={[textStyle, { lineHeight, includeFontPadding: false }]}>{digit}</Text>
      </View>
    );
  }

  // If it's a number, render the tumbling vertical column from 0-9
  return (
    <View style={{ height: lineHeight, overflow: 'hidden' }}>
      <Animated.View style={{ transform: [{ translateY: animatedValue }] }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((val) => (
          <Text 
            key={val} 
            style={[
              textStyle, 
              { 
                height: lineHeight, 
                lineHeight: lineHeight, 
                includeFontPadding: false, // Prevents Android/iOS vertical offset drift relative to the fixed height box
                textAlign: 'center'
              }
            ]}
          >
            {val}
          </Text>
        ))}
      </Animated.View>
    </View>
  );
};

export default function AnimatedAmount({ amount, prefix = 'LKR ', style }: AnimatedAmountProps) {
  // Use a default fontSize if none is provided
  const flattenedStyle = StyleSheet.flatten(style || {});
  const fontSize = flattenedStyle.fontSize || 16;
  
  // We establish a strict fixed bounding box line-height exactly 1.2x taller than the font
  // It guarantees the digits won't clip vertically while sliding
  const lineHeight = fontSize * 1.2;

  // Add commas
  const formattedString = amount.toLocaleString('en-US'); 
  const chars = formattedString.split('');

  return (
    <View style={styles.container}>
      {/* Optional Prefix */}
      {!!prefix && (
        <View style={{ height: lineHeight, justifyContent: 'center' }}>
          <Text style={[flattenedStyle, { lineHeight, includeFontPadding: false }]}>
            {prefix}
          </Text>
        </View>
      )}
      
      {/* Tumble Digits */}
      {chars.map((char, index) => {
        // By assigning the key relative from the end of the string backwards (e.g. 1s column = 1, 10s = 2)
        // We guarantee that React re-uses the exact same Animated.View instances for the same columns
        // even if the number grows in length (like 500 growing to 1,500)
        const key = chars.length - index;
        return (
          <AnimatedDigit 
            key={`char-${key}`} 
            digit={char} 
            textStyle={flattenedStyle} 
            lineHeight={lineHeight} 
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  }
});
