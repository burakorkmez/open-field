import { useStudio } from './studio';
import { useUser } from '@clerk/expo';
import { useState } from 'react';
import {
  View,
  TextInput,
  ScrollView,
  Image,
  useWindowDimensions,
} from 'react-native';
import {
  categories,
  draft,
  photos,
  presets,
  type Category,
  type Preset,
  type Route,
} from './catalog';
import {
  bg,
  Chips,
  Header,
  Icon,
  lime,
  Media,
  muted,
  s,
  Text,
  Tap,
} from './ui';

export type Go = (route: Route) => void;
function Card({ item, width, go }: { item: Preset; width: number; go: Go }) {
  return (
    <Tap
      label={`Try ${item.title}`}
      onPress={() => go({ screen: 'Composer', draft: draft('Effect', item) })}
      style={{
        width,
        minHeight: width * 1.36,
        overflow: 'hidden',
        borderRadius: 18,
        padding: 12,
        justifyContent: 'flex-end',
      }}
    >
      <Media photo={item.photo} />
      <View
        style={[
          s.center,
          {
            width: 27,
            height: 27,
            backgroundColor: '#09090973',
            borderRadius: 14,
            position: 'absolute',
            top: 10,
            right: 10,
          },
        ]}
      >
        <Icon name="play" size={14} />
      </View>
      <Text
        style={[
          s.label,
          { fontSize: 15, textShadowColor: '#000', textShadowRadius: 6 },
        ]}
      >
        {item.title}
      </Text>
    </Tap>
  );
}
export function Explore({ go }: { go: Go }) {
  const { profile } = useStudio();
  const first = profile?.preferences?.category ?? categories[0];
  return <Feed key={first} go={go} first={first} />;
}
function Feed({ go, first }: { go: Go; first: Category }) {
  const { user } = useUser();
  const sections = [first, ...categories.filter((item) => item !== first)];
  const featured = presets
    .filter((item) => item.category === first)
    .slice(0, 3);
  const { width } = useWindowDimensions();
  const [active, setActive] = useState(0);
  const w = Math.min(width, 720) - 36;
  return (
    <>
      <Header title="Open Field">
        <Tap
          label="Profile and settings"
          onPress={() => go({ screen: 'Profile' })}
          style={[s.row, { gap: 12 }]}
        >
          <View
            style={[
              s.row,
              {
                gap: 5,
                borderRadius: 20,
                backgroundColor: '#202320',
                paddingHorizontal: 11,
                paddingVertical: 7,
              },
            ]}
          >
            <Icon name="star" color={lime} size={15} />
            <Text style={{ fontSize: 13, color: lime }}>Dev</Text>
          </View>
          <Image
            source={user ? { uri: user.imageUrl } : photos.studio}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: '#444',
            }}
          />
        </Tap>
      </Header>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[s.tabEnd, { paddingTop: 5 }]}
        showsVerticalScrollIndicator={false}
      >
        <ScrollView
          key={w}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: 18, borderRadius: 24, overflow: 'hidden' }}
          onMomentumScrollEnd={(e) =>
            setActive(Math.round(e.nativeEvent.contentOffset.x / w))
          }
        >
          {featured.map((item) => (
            <Tap
              key={item.title}
              label={`Try featured effect ${item.title}`}
              onPress={() =>
                go({ screen: 'Composer', draft: draft('Effect', item) })
              }
              style={{
                width: w,
                minHeight: Math.min(375, w * 0.84),
                padding: 20,
                justifyContent: 'space-between',
                gap: 50,
              }}
            >
              <Media
                photo={item.photo}
                animate={active === featured.indexOf(item)}
              />
              <View
                style={[
                  s.row,
                  {
                    gap: 6,
                    alignSelf: 'flex-start',
                    borderRadius: 20,
                    backgroundColor: '#0C0C0E95',
                    paddingHorizontal: 10,
                    paddingVertical: 7,
                  },
                ]}
              >
                <Icon name="spark" size={15} color={lime} />
                <Text
                  style={{ fontWeight: '700', letterSpacing: 1, fontSize: 10 }}
                >
                  FEATURED
                </Text>
              </View>
              <View style={{ gap: 13 }}>
                <Text
                  style={{
                    fontSize: 36,
                    fontWeight: '800',
                    letterSpacing: -1.4,
                    textShadowColor: '#0006',
                    textShadowRadius: 10,
                  }}
                >
                  {item.title}
                </Text>
                <View style={s.between}>
                  <View
                    style={[
                      s.row,
                      {
                        backgroundColor: lime,
                        borderRadius: 25,
                        paddingVertical: 12,
                        paddingHorizontal: 18,
                      },
                    ]}
                  >
                    <Text style={{ color: bg, fontWeight: '700' }}>
                      Try effect
                    </Text>
                    <Icon name="arrow" size={17} color={bg} />
                  </View>
                  <View style={[s.row, { gap: 5 }]}>
                    {featured.map((f, i) => (
                      <View
                        key={f.title}
                        style={{
                          backgroundColor: i === active ? 'white' : '#ffffff75',
                          width: i === active ? 20 : 6,
                          height: 6,
                          borderRadius: 5,
                        }}
                      />
                    ))}
                  </View>
                </View>
              </View>
            </Tap>
          ))}
        </ScrollView>
        {sections.map((category) => (
          <View key={category} style={{ marginTop: 16 }}>
            <View
              style={[s.between, { paddingHorizontal: 18, marginBottom: 5 }]}
            >
              <Text style={[s.section, s.fill]}>{category}</Text>
              <Tap
                label={`See all ${category}`}
                onPress={() => go({ screen: 'Gallery', category })}
                style={[s.row, { gap: 4 }]}
              >
                <Text sub>See all</Text>
                <Icon name="next" size={14} color={muted} />
              </Tap>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 11, paddingHorizontal: 18 }}
            >
              {presets
                .filter(
                  (p) => p.category === category && p !== featured[active],
                )
                .map((item) => (
                  <Card
                    key={item.photo}
                    item={item}
                    go={go}
                    width={Math.min(w * 0.41, 176)}
                  />
                ))}
            </ScrollView>
          </View>
        ))}
      </ScrollView>
    </>
  );
}
export function Gallery({
  initial,
  go,
  back,
}: {
  initial?: Category;
  go: Go;
  back: () => void;
}) {
  const [query, setQuery] = useState('');
  const [category, select] = useState<string>(initial ?? 'All');
  const matches = presets.filter(
    (p) =>
      (category === 'All' || p.category === category) &&
      [p.title, p.category, p.description]
        .join(' ')
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const w = (Math.min(useWindowDimensions().width, 720) - 48) / 2;
  return (
    <>
      <Header title="Effects" back={back} />
      <View style={{ paddingHorizontal: 18, paddingBottom: 12 }}>
        <View
          style={[
            s.row,
            {
              paddingHorizontal: 12,
              borderRadius: 15,
              backgroundColor: '#1D1E22',
              marginBottom: 10,
            },
          ]}
        >
          <Icon name="search" size={18} color={muted} />
          <TextInput
            style={[s.input, { minHeight: 46 }]}
            placeholder="Search effects and camera moves"
            placeholderTextColor={muted}
            accessibilityLabel="Search templates"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Tap
              label="Clear search"
              style={s.center}
              onPress={() => setQuery('')}
            >
              <Icon name="close" />
            </Tap>
          )}
        </View>
        <Chips
          items={
            initial
              ? ['All', initial, ...categories.filter((c) => c !== initial)]
              : ['All', ...categories]
          }
          value={category}
          onChange={select}
        />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          s.wrap,
          { gap: 12, paddingHorizontal: 18, paddingBottom: 24 },
        ]}
      >
        {!matches.length && (
          <Text sub>No templates found. Try a different word or category.</Text>
        )}
        {matches.map((item) => (
          <Card item={item} width={w} go={go} key={item.title} />
        ))}
      </ScrollView>
    </>
  );
}
