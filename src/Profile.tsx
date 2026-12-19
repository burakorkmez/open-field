import { useUser, useClerk } from '@clerk/expo';
import { useStudio } from './studio';
import { Preferences } from './Preferences';
import { useState } from 'react';
import { Alert, Image, ScrollView, Switch, View } from 'react-native';
import {
  Button,
  Header,
  Icon,
  lime,
  line,
  Media,
  muted,
  s,
  Sheet,
  Text,
  Tap,
} from './ui';

const panels = {
  'Help & Support': [
    [
      'How do I try an effect?',
      'Choose an effect in Explore, choose an image and confirm Generate. Presets guide the video model with prompts.',
    ],
    [
      'Where are my creations?',
      'Your creations are saved to your private library. Use the sample library switch to hide the starter collection.',
    ],
    ['Contact support', 'A support link hasn’t been connected to this demo.'],
  ],
  'Terms of Service': [
    [
      'Demo preview',
      'Open Field is a tutorial project. Generation uses a shared Gateway balance. Prices and times are estimates. Only upload images you have permission to use.',
    ],
    ['Publication status', 'The full terms will appear here when available.'],
  ],
  'Privacy Policy': [
    [
      'Demo preview',
      'Clerk handles sign-in. Convex stores your preferences, prompts and results. Generation sends your prompt and selected image to Vercel AI Gateway and its provider. Anyone with a result link can access that file. Sentry receives crash diagnostics and performance traces. On iOS and Android, Sentry can record screen activity, including visible prompts, images and account details, without masking.',
    ],
    [
      'Publication status',
      'The full privacy policy will appear here when available.',
    ],
  ],
  'Log out': [
    [
      'Log out of Open Field?',
      'Your saved history will be available when you sign back in.',
    ],
  ],
  'Delete account': [
    [
      'Account deletion is permanent',
      'Deletion is not available in this tutorial. This preview does not remove your account or history.',
    ],
  ],
};
type Panel = keyof typeof panels;

export function Profile({
  back,
  samples,
  setSamples,
}: {
  back: () => void;
  samples: boolean;
  setSamples: (v: boolean) => void;
}) {
  const [panel, open] = useState<Panel>();
  const { user } = useUser();
  const { signOut } = useClerk();
  const { profile, ready } = useStudio();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  if (editing)
    return (
      <Preferences
        initial={profile?.preferences}
        back={() => setEditing(false)}
      />
    );
  async function logout() {
    setBusy(true);

    try {
      await signOut();
      close();
    } catch {
      Alert.alert('Could not log out', 'Try again when connected.');
    } finally {
      setBusy(false);
    }
  }
  const close = () => open(undefined);
  const destructive = panel === 'Delete account';
  const group = (title: string, items: Panel[]) => (
    <View style={{ gap: 9 }}>
      <Text sub style={{ marginLeft: 6, fontWeight: '600' }}>
        {title}
      </Text>
      <View style={[s.panel, { paddingVertical: 2, gap: 0 }]}>
        {items.map((item, i) => (
          <Tap
            key={item}
            label={item}
            onPress={() => open(item)}
            style={[
              s.between,
              { minHeight: 56, borderTopWidth: i ? 0.5 : 0, borderColor: line },
            ]}
          >
            <Text
              style={[
                s.fill,
                item === 'Delete account' && { color: '#ff9489' },
              ]}
            >
              {item}
            </Text>
            <Icon name="next" size={16} color={muted} />
          </Tap>
        ))}
      </View>
    </View>
  );
  return (
    <>
      <Header back={back} title="Profile & settings" />
      <ScrollView contentContainerStyle={s.page}>
        <View style={[s.row, { gap: 16, paddingVertical: 6 }]}>
          <View
            style={{
              width: 68,
              height: 68,
              overflow: 'hidden',
              borderRadius: 34,
            }}
          >
            {user ? (
              <Image source={{ uri: user.imageUrl }} style={s.fill} />
            ) : (
              <Media photo="studio" shade={false} />
            )}
          </View>
          <View style={[s.fill, { gap: 4 }]}>
            <Text style={s.section}>
              {user?.fullName || profile?.name || 'Creator'}
            </Text>
            <Text sub>
              {user?.primaryEmailAddress?.emailAddress || 'Open Field · Demo'}
            </Text>
          </View>
        </View>
        <Tap
          label="Studio preferences"
          onPress={() => setEditing(true)}
          style={[s.panel, s.row]}
        >
          <View style={[s.fill, { gap: 5 }]}>
            <Text style={s.label}>Studio preferences</Text>
            <Text sub>
              {profile?.preferences?.format} · {profile?.preferences?.category}
            </Text>
          </View>
          <Icon name="next" size={18} color={muted} />
        </Tap>
        <View style={s.panel}>
          <View style={s.between}>
            <Text style={s.fill}>Show sample library</Text>
            <Switch
              accessibilityLabel="Show sample library"
              trackColor={{ true: lime }}
              disabled={!ready}
              value={samples}
              onValueChange={setSamples}
            />
          </View>
          <Text sub>Include starter examples alongside your own previews.</Text>
        </View>
        {group('Support & legal', [
          'Help & Support',
          'Terms of Service',
          'Privacy Policy',
        ])}
        {group('Account', ['Log out', 'Delete account'])}
        <Text sub style={{ textAlign: 'center' }}>
          Open Field 1.0.0
        </Text>
      </ScrollView>
      {panel && (
        <Sheet title={panel} close={close}>
          {panels[panel].map(([heading, details]) => (
            <View key={heading} style={s.panel}>
              <Text style={s.label}>{heading}</Text>
              <Text sub style={{ lineHeight: 21 }}>
                {details}
              </Text>
            </View>
          ))}
          {destructive || panel === 'Log out' ? (
            <>
              <Button
                label={
                  destructive
                    ? 'Delete account · Demo'
                    : busy
                      ? 'Logging out…'
                      : 'Log out'
                }
                disabled={destructive || busy}
                style={{ backgroundColor: destructive ? '#8B322E' : '#41434B' }}
                onPress={destructive ? close : logout}
              />
              <Button label="Cancel" disabled={busy} onPress={close} />
            </>
          ) : (
            <Button label="Done" onPress={close} />
          )}
        </Sheet>
      )}
    </>
  );
}
