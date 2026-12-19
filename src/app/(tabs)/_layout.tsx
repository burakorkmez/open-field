import { NativeTabs } from 'expo-router/native-tabs';
import { Platform } from 'react-native';
import { lime, muted, surface } from '../../ui';

const titles = { index: 'Explore', create: 'Create', library: 'Library' };

export default function Tabs() {
  return (
    <NativeTabs
      tintColor={lime}
      iconColor={{ default: muted, selected: lime }}
      labelStyle={{ default: { color: muted }, selected: { color: lime } }}
      backgroundColor={Platform.OS === 'android' ? surface : undefined}
      indicatorColor="#394123"
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="safari.fill" md="explore" />
        <NativeTabs.Trigger.Label>{titles.index}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="create">
        <NativeTabs.Trigger.Icon sf="plus.circle.fill" md="add_circle" />
        <NativeTabs.Trigger.Label>{titles.create}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="library">
        <NativeTabs.Trigger.Icon sf="rectangle.stack.fill" md="photo_library" />
        <NativeTabs.Trigger.Label>{titles.library}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
