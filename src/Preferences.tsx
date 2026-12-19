import { useClerk, useUser } from '@clerk/expo';
import { useMutation } from 'convex/react';
import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { api } from '../convex/_generated/api';
import { categories, type Category, type Output, type Photo } from './catalog';
import { bg, Button, Header, Icon, lime, Media, s, Tap, Text } from './ui';

const formats: Output[] = ['Image', 'Video'];
const artwork: Record<Output | Category, Photo> = {
  Image: 'rose',
  Video: 'wave',
  'Viral effects': 'flash',
  'Camera moves': 'desert',
  'Dream worlds': 'balloon',
  'Product shots': 'sneaker',
};
type Choices = { format: Output; category: Category };

function Options<T extends Output | Category>({
  title,
  items,
  value,
  choose,
}: {
  title: string;
  items: readonly T[];
  value: T;
  choose: (choice: T) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width / fontScale < 318;
  return (
    <View style={{ gap: 12 }}>
      <Text style={s.section}>{title}</Text>
      <View
        style={{
          flexDirection: stacked ? 'column' : 'row',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        {items.map((item) => {
          const selected = value === item;
          const label =
            item === 'Image' ? 'Images' : item === 'Video' ? 'Videos' : item;
          return (
            <Tap
              key={item}
              label={label}
              selected={selected}
              onPress={() => choose(item)}
              style={{
                flexGrow: 1,
                flexBasis: stacked ? 'auto' : '45%',
                overflow: 'hidden',
                minHeight: stacked ? 98 : Math.min(width * 0.37, 190),
                borderWidth: 2,
                borderColor: selected ? lime : '#242528',
                borderRadius: 18,
                padding: 12,
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <Media photo={artwork[item]} />
              <View
                style={[
                  s.center,
                  {
                    alignSelf: 'flex-end',
                    borderRadius: 14,
                    width: 25,
                    height: 25,
                    backgroundColor: selected ? lime : '#12121270',
                    borderColor: selected ? lime : '#ffffffaa',
                    borderWidth: 1,
                  },
                ]}
              >
                {selected && <Icon name="check" color={bg} size={16} />}
              </View>
              <Text style={s.label}>{label}</Text>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

export function Preferences({
  initial,
  back,
}: {
  initial?: Choices;
  back?: () => void;
}) {
  const { user } = useUser();
  const { signOut } = useClerk();
  const saveProfile = useMutation(api.studio.saveProfile);
  const [format, setFormat] = useState<Output>(initial?.format ?? 'Image');
  const [category, setCategory] = useState<Category>(
    initial?.category ?? 'Viral effects',
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function save() {
    setBusy(true);
    setError('');
    try {
      await saveProfile({ preferences: { format, category } });
      back?.();
    } catch {
      setError('Couldn’t save your choices. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header
        title={initial ? 'Studio preferences' : 'Open Field'}
        back={back}
      />
      <ScrollView contentContainerStyle={[s.page, { gap: 24, paddingTop: 8 }]}>
        <View style={{ gap: 8 }}>
          <Text style={[s.title, { fontSize: 29 }]}>
            {initial
              ? 'Personalize your studio'
              : user?.firstName
                ? `Welcome, ${user.firstName}`
                : 'Welcome to Open Field'}
          </Text>
          <Text sub style={{ lineHeight: 20 }}>
            Choose what appears first in Create and Explore. You can change
            these anytime in Profile.
          </Text>
        </View>
        <Options
          title="What do you create most?"
          items={formats}
          value={format}
          choose={setFormat}
        />
        <Options
          title="What inspires you?"
          items={categories}
          value={category}
          choose={setCategory}
        />
        {!!error && <Text style={{ color: '#ff9489' }}>{error}</Text>}
        <View style={{ gap: 6 }}>
          <Button
            primary
            label={
              busy ? 'Saving…' : initial ? 'Save changes' : 'Open my studio'
            }
            onPress={save}
            disabled={busy}
          />
          {!initial && (
            <Tap
              label="Sign out"
              disabled={busy}
              onPress={() => void signOut()}
              style={s.center}
            >
              <Text sub>Sign out</Text>
            </Tap>
          )}
        </View>
      </ScrollView>
    </>
  );
}
