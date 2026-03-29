import { Kavoon_400Regular, useFonts } from '@expo-google-fonts/kavoon';
import { Nunito_700Bold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { Stack } from "expo-router";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { LogLevel, OneSignal } from 'react-native-onesignal';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Kavoon_400Regular,
    Nunito_900Black,
    Nunito_700Bold
  });

  useEffect(() => {
    // 💡 CUSTOMIZE LATER: Remove verbose logging in production
    OneSignal.Debug.setLogLevel(LogLevel.Verbose);
    
    // 💡 CUSTOMIZE LATER: Replace YOUR_APP_ID with your actual OneSignal App ID
    OneSignal.initialize('YOUR_APP_ID');

    // 💡 CUSTOMIZE LATER: This prompts the user for push permissions on app start.
    // For better UX, you later might want to remove this here and trigger it via an In-App Message or button.
    OneSignal.Notifications.requestPermission(true);
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
