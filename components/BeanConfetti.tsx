import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const CONFETTI_COUNT = 18; // Amount of beans to burst

export interface BeanConfettiRef {
  trigger: () => void;
}

const BeanConfetti = forwardRef<BeanConfettiRef>((props, ref) => {
  const [particles, setParticles] = useState<any[]>([]);
  // Each trigger increments this. The cleanup callback only fires if it
  // still matches, preventing a stale burst from wiping a newer one.
  const generationRef = useRef(0);

  useImperativeHandle(ref, () => ({
    trigger: () => {
      const myGeneration = ++generationRef.current;

      const newParticles = Array.from({ length: CONFETTI_COUNT }).map((_, i) => ({
        id: Date.now() + i,
        startX: Math.random() * SCREEN_WIDTH,
        endX: Math.random() * SCREEN_WIDTH,
        endY: -SCREEN_HEIGHT * 0.5 - Math.random() * 200,
        size: Math.random() * 45 + 30,
        startRot: Math.random() * 360,
        endRot: Math.random() * 1080 - 540,
        duration: Math.random() * 3000 + 3500,
        anim: new Animated.Value(0),
      }));

      setParticles(newParticles);

      Animated.parallel(
        newParticles.map((p) =>
          Animated.timing(p.anim, {
            toValue: 1,
            duration: p.duration,
            easing: Easing.out(Easing.sin),
            useNativeDriver: true,
          })
        )
      ).start(() => {
        // Only clear if THIS trigger is still the most recent one
        if (generationRef.current === myGeneration) {
          setParticles([]);
        }
      });
    },
  }));

  if (particles.length === 0) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {particles.map((p) => {
        const translateY = p.anim.interpolate({
          inputRange: [0, 1],
          outputRange: [SCREEN_HEIGHT + p.size, p.endY],
        });

        const translateX = p.anim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [p.startX, (p.startX + p.endX) / 2 + (Math.random() * 150 - 75), p.endX],
        });

        const rotation = p.anim.interpolate({
          inputRange: [0, 1],
          outputRange: [`${p.startRot}deg`, `${p.startRot + p.endRot}deg`],
        });

        return (
          <Animated.View
            key={p.id}
            style={[
              styles.particle,
              {
                width: p.size,
                height: p.size,
                transform: [
                  { translateX },
                  { translateY },
                  { rotate: rotation },
                ],
              },
            ]}
          >
            <Image
              source={require('../assets/images/icon.svg')}
              style={{ width: '100%', height: '100%' }}
              contentFit="contain"
            />
          </Animated.View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999, // Hard overlay guarantee 
    elevation: 9999,
  },
  particle: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
});

export default BeanConfetti;
