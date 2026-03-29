import { Stack } from "expo-router";
import { useFonts, Kavoon_400Regular } from '@expo-google-fonts/kavoon';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Kavoon_400Regular,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
