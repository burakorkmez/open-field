import { Image, ScrollView, View, useWindowDimensions } from 'react-native';
import { draft, photos } from '../../catalog';
import { useStudio } from '../../studio';
import {
  Frame,
  Header,
  Icon,
  Media,
  Tap,
  Text,
  bg,
  lime,
  muted,
  s,
} from '../../ui';

const modes = [
  { flow: 'Image', photo: 'rose', icon: 'image' },
  { flow: 'Video', photo: 'wave', icon: 'video' },
] as const;
const tools = [
  {
    title: 'Effects',
    photo: 'nova',
    info: 'Explore looks and camera moves',
    screen: 'Gallery',
  },
  {
    title: 'Character Swap',
    photo: 'float',
    info: 'Demo · Pair a clip with a character',
    screen: 'Composer',
  },
] as const;

export default function Create() {
  const { go, profile } = useStudio();
  const orderedModes =
    profile?.preferences?.format === 'Video' ? [...modes].reverse() : modes;
  const { width, fontScale } = useWindowDimensions();
  const stack = width / fontScale < 305;
  return (
    <Frame tab>
      <Header title="Create">
        <Tap
          label="Profile and settings"
          onPress={() => go({ screen: 'Profile' })}
          style={s.round}
        >
          <Icon name="user" />
        </Tap>
      </Header>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[s.page, s.tabEnd, { gap: 12 }]}
      >
        <View style={{ flexDirection: stack ? 'column' : 'row', gap: 12 }}>
          {orderedModes.map(({ flow, photo, icon }) => (
            <Tap
              key={flow}
              label={`Create ${flow}`}
              onPress={() => go({ screen: 'Composer', draft: draft(flow) })}
              style={{
                flexGrow: 1,
                flexBasis: stack ? 'auto' : 0,
                minHeight: stack ? 160 : Math.min(width * 0.76, 360),
                borderRadius: 21,
                overflow: 'hidden',
                padding: 14,
                justifyContent: 'space-between',
                gap: 28,
              }}
            >
              <Media photo={photo} />
              <View
                style={[
                  s.center,
                  {
                    width: 38,
                    height: 38,
                    borderRadius: 19,
                    backgroundColor: '#090a0c88',
                  },
                ]}
              >
                <Icon name={icon} size={20} />
              </View>
              <View style={s.between}>
                <Text style={[s.title, s.fill, { fontSize: 23 }]}>{flow}</Text>
                <View
                  style={[
                    s.center,
                    {
                      width: 31,
                      height: 31,
                      borderRadius: 16,
                      backgroundColor: lime,
                    },
                  ]}
                >
                  <Icon name="arrow" rotate={-45} color={bg} size={18} />
                </View>
              </View>
            </Tap>
          ))}
        </View>
        <Text style={[s.section, { marginTop: 16, marginBottom: 2 }]}>
          Creative tools
        </Text>
        {tools.map(({ title, photo, info, screen }) => (
          <Tap
            key={title}
            label={title}
            onPress={() =>
              go(
                screen === 'Gallery'
                  ? { screen }
                  : { screen, draft: draft('Swap') },
              )
            }
            style={[s.panel, s.row, { padding: 12, gap: 14 }]}
          >
            <Image
              accessible={false}
              source={photos[photo]}
              style={{ width: 68, height: 76, borderRadius: 12 }}
            />
            <View style={[s.fill, { gap: 5 }]}>
              <Text style={s.label}>{title}</Text>
              <Text sub>{info}</Text>
            </View>
            <Icon name="next" size={18} color={muted} />
          </Tap>
        ))}
      </ScrollView>
    </Frame>
  );
}
