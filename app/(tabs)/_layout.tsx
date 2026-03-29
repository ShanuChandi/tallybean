import { Icon, Label, NativeTabs } from 'expo-router/unstable-native-tabs';
import { theme } from '../../constants/theme';

export default function TabLayout() {
  return (
    <NativeTabs tintColor={theme.colors.primary}>
      <NativeTabs.Trigger name="index">
        <Label>Home</Label>
        <Icon sf="house.fill" drawable="custom_home_drawable" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="history">
        <Icon sf="clock.fill" drawable="custom_history_drawable" />
        <Label>History</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="subscriptions">
        <Icon sf="doc.text.fill" drawable="custom_receipt_drawable" />
        <Label>Subscriptions</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <Icon sf="gear" drawable="custom_settings_drawable" />
        <Label>Settings</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
