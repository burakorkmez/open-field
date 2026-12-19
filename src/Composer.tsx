import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import {
  Alert,
  Image,
  Keyboard,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import {
  photoNames,
  compatible,
  price,
  settings,
  validation,
  type Draft,
  type Field,
  type Photo,
} from './catalog';
import {
  Button,
  Chips,
  Header,
  Icon,
  lime,
  line,
  Media,
  muted,
  s,
  Sheet,
  surface,
  Text,
  Tap,
} from './ui';
const starters = {
  Image: [
    [
      'Editorial',
      'A red silk coat in a stark white gallery, fashion editorial, sculptural side lighting and subtle film grain.',
    ],
    [
      'Miniature',
      'A tiny bookstore inside a teacup on a rainy windowsill, hand-painted miniature, warm window light.',
    ],
    [
      'Packshot',
      'A frosted cobalt perfume bottle on wet black stone, silver reflections and a single shaft of light.',
    ],
    [
      'Surreal',
      'A cat soaring through golden clouds, with tiny colorful vintage cars floating beside it.',
    ],
  ],
  Video: [
    [
      'Cloud ride',
      'Follow a cat flying through sunlit clouds with tiny cars cruising beside it. Gentle tracking shot, wind in its fur.',
    ],
    [
      'Slow orbit',
      'Orbit the subject slowly at eye level. Let the background drift into soft focus while the light warms.',
    ],
    [
      'Night drive',
      'Follow a sports car through rain at night, neon reflections gliding across its paint. Low moving camera.',
    ],
    [
      'Time lapse',
      'Hold the frame still as sunset turns into night. Clouds streak past and city lights flicker on.',
    ],
  ],
} as const;
const clips: Photo[] = ['float', 'fashion', 'flash', 'desert'];
type Picker = 'Model' | 'Source' | 'Reference' | 'Location' | Field;
export function Composer({
  value: d,
  update,
  back,
  submit,
  busy,
}: {
  value: Draft;
  update: (next: Draft) => void;
  back: () => void;
  submit: () => void;
  busy: boolean;
}) {
  const [advanced, toggle] = useState(false);
  const [picker, show] = useState<Picker>();
  const [query, search] = useState('');
  const close = () => {
    show(undefined);
    search('');
  };
  const change = (patch: Partial<Draft>) => {
    const next = { ...d, ...patch };
    if (next.model && !compatible(next).includes(next.model)) {
      next.model = compatible(next)[0];
      next.values = {};
    }
    update(next);
  };
  const open = (key: Picker) => {
    Keyboard.dismiss();
    show(key);
  };
  const isEffect = d.flow === 'Effect',
    isSwap = d.flow === 'Swap',
    isVideo = d.flow === 'Video';
  const error = validation(d);
  async function choosePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.9,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.fileSize && asset.fileSize > 5242880)
        return Alert.alert('Choose an image under 5 MB.');
      change({
        uri: asset.uri,
        reference: undefined,
        mode: 'Image',
        values: {},
      });
    } catch {
      Alert.alert('Unable to open photos', 'Check photo access and try again.');
    }
  }
  const active = settings(d).find((o) => o.field === picker);
  const matches = compatible(d).filter((m) =>
    [m.name, m.provider, m.description]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const slot = (
    key: 'Reference' | 'Source' | 'Location',
    title: string,
    required = false,
  ) => {
    const src =
      key === 'Source'
        ? 'source'
        : key === 'Location'
          ? 'location'
          : 'reference';
    const uri = key === 'Reference' ? d.uri : undefined;
    const photo = d[src];
    const selected = uri || photo;
    const set = (p?: Photo) =>
      change({
        [src]: p,
        uri: undefined,
        ...(d.flow === 'Image' ? { mode: p ? 'Image' : 'Text' } : {}),
      });
    return (
      <View
        style={[
          s.row,
          {
            borderStyle: 'dashed',
            borderWidth: 1,
            borderColor: selected ? lime : '#494A50',
            borderRadius: 17,
            padding: 10,
            backgroundColor: '#15161a',
          },
        ]}
      >
        <Tap
          label={`Choose ${title}`}
          onPress={() => open(key)}
          style={[s.row, s.fill, { justifyContent: 'flex-start' }]}
        >
          <View
            style={[
              s.round,
              {
                width: 60,
                height: 64,
                borderRadius: 11,
                overflow: 'hidden',
                backgroundColor: '#292A30',
              },
            ]}
          >
            {uri ? (
              <Image source={{ uri }} style={{ width: 60, height: 64 }} />
            ) : photo ? (
              <Media photo={photo} shade={false} />
            ) : (
              <Icon name={key === 'Source' ? 'video' : 'image'} color={muted} />
            )}
          </View>
          <View style={[s.fill, { gap: 4 }]}>
            <Text style={s.label}>{title}</Text>
            <Text sub>
              {uri
                ? 'Image selected'
                : photo
                  ? 'Sample selected'
                  : required
                    ? 'Required'
                    : 'Optional'}
            </Text>
          </View>
        </Tap>
        <Tap
          label={selected ? `Remove ${title}` : `Add ${title}`}
          style={s.center}
          onPress={() => (selected ? set() : open(key))}
        >
          <Icon name={selected ? 'close' : 'plus'} size={19} />
        </Tap>
      </View>
    );
  };
  const model = d.model && (
    <Tap
      label={`Select model, ${d.model.name}`}
      onPress={() => open('Model')}
      style={[s.panel, s.row]}
    >
      <View style={[s.round, { backgroundColor: '#303139' }]}>
        <Icon name="spark" color={lime} />
      </View>
      <View style={[s.fill, { gap: 4 }]}>
        <Text sub>Model</Text>
        <Text style={s.label}>{d.model.name}</Text>
      </View>
      <Icon name="next" size={18} />
    </Tap>
  );
  return (
    <>
      <Header
        title={
          isSwap ? 'Character Swap' : (d.preset?.title ?? `Create ${d.flow}`)
        }
        back={back}
      >
        <Text style={{ color: lime, fontSize: 12 }}>
          {isSwap ? 'DEMO' : 'AI'}
        </Text>
      </Header>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[s.page, { gap: 14 }]}
      >
        {(d.preset || isSwap) && (
          <View
            style={{
              overflow: 'hidden',
              borderRadius: 21,
              minHeight: 210,
              justifyContent: 'flex-end',
              padding: 16,
            }}
          >
            <Media photo={d.preset?.photo ?? 'float'} animate />
            <Text style={s.label}>Sample preview</Text>
          </View>
        )}
        {isSwap && (
          <Text sub>
            Pair a source clip with a whole-person and outfit reference. This
            mock does not replace anyone or test motion fidelity.
          </Text>
        )}
        {d.preset && <Text>{d.preset.description}</Text>}
        {d.preset && !d.reference && !d.uri && (
          <Button
            label="Use preview photo"
            icon="image"
            onPress={() =>
              change({ reference: d.preset?.photo, mode: 'Image' })
            }
          />
        )}
        {isVideo && (
          <Chips
            items={['Text to video', 'Image to video']}
            value={`${d.mode} to video`}
            onChange={(v) =>
              change({
                mode: v.startsWith('Text') ? 'Text' : 'Image',
                reference: undefined,
                uri: undefined,
                values: {},
              })
            }
          />
        )}
        {!isEffect && model}
        {isSwap && slot('Source', 'Source video', true)}
        {(!isVideo || d.mode === 'Image') &&
          slot(
            'Reference',
            isSwap
              ? 'Character image'
              : isEffect
                ? 'Subject image'
                : isVideo
                  ? 'First frame'
                  : 'Reference image',
            d.flow !== 'Image',
          )}
        {!isSwap &&
          (isEffect || settings(d).length > 0) &&
          (!isVideo || d.mode === 'Image') && (
            <Button
              label="Choose from photos"
              icon="image"
              onPress={choosePhoto}
            />
          )}
        <View style={s.panel}>
          <View style={s.between}>
            <Text style={s.label}>Prompt</Text>
            <Text sub>{isSwap || isEffect ? 'Optional' : 'Required'}</Text>
          </View>
          <TextInput
            multiline
            accessibilityLabel="Prompt"
            style={[
              s.input,
              { flex: 0, minHeight: 95, textAlignVertical: 'top' },
            ]}
            placeholderTextColor="#92939A"
            placeholder={
              isVideo
                ? 'Describe the scene and movement…'
                : d.flow === 'Image'
                  ? 'Describe the image you imagine…'
                  : 'Add details about the look or setting…'
            }
            value={d.prompt}
            onChangeText={(prompt) => change({ prompt })}
            maxLength={1500}
          />
        </View>
        {(d.flow === 'Image' || d.flow === 'Video') && !d.prompt.trim() && (
          <View style={{ gap: 6 }}>
            <Text sub>Try a prompt</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 8 }}
            >
              {starters[d.flow].map(([name, prompt]) => (
                <Tap
                  key={name}
                  label={`Use ${name} prompt`}
                  onPress={() => change({ prompt })}
                  style={[
                    s.row,
                    {
                      backgroundColor: surface,
                      borderRadius: 22,
                      paddingHorizontal: 14,
                      minHeight: 44,
                    },
                  ]}
                >
                  <Icon name="spark" size={15} color={lime} />
                  <Text>{name}</Text>
                </Tap>
              ))}
            </ScrollView>
          </View>
        )}
        {!isSwap && (isEffect || settings(d).length > 0) && (
          <>
            <Tap
              label={
                advanced
                  ? 'Collapse advanced options'
                  : 'Expand advanced options'
              }
              onPress={() => toggle(!advanced)}
              style={[s.row, { paddingHorizontal: 4 }]}
            >
              <Icon name="tune" size={20} />
              <Text style={[s.fill, s.label]}>Advanced options</Text>
              <Icon name="next" rotate={advanced ? -90 : 90} size={18} />
            </Tap>
            {advanced && (
              <>
                {isEffect && model}
                <View style={s.wrap}>
                  {settings(d).map(({ field, value }) => (
                    <Tap
                      key={field}
                      label={`${field} ${value}`}
                      onPress={() => open(field)}
                      style={[
                        s.row,
                        {
                          borderRadius: 12,
                          paddingHorizontal: 13,
                          paddingVertical: 10,
                          backgroundColor: surface,
                        },
                      ]}
                    >
                      <Text sub>{field}</Text>
                      <Text>{value}</Text>
                      <Icon name="next" size={13} rotate={90} />
                    </Tap>
                  ))}
                </View>
              </>
            )}
          </>
        )}
      </ScrollView>
      <View style={s.footer}>
        <Text sub style={{ textAlign: 'center' }}>
          {error ||
            (isSwap
              ? 'Demo only · No credits spent'
              : 'Estimated cost in USD · Confirm before generating')}
        </Text>
        <Button
          label={
            busy
              ? 'Submitting…'
              : isSwap
                ? 'Run demo'
                : `Generate  ·  ${price(d)}`
          }
          icon="spark"
          primary
          disabled={busy || !!error}
          onPress={submit}
        />
      </View>
      {picker === 'Model' && (
        <Sheet title="Choose model" close={close}>
          <View
            style={[
              s.row,
              {
                backgroundColor: surface,
                paddingHorizontal: 12,
                borderRadius: 14,
              },
            ]}
          >
            <Icon name="search" size={19} color={muted} />
            <TextInput
              accessibilityLabel="Search models"
              placeholder="Search models or providers"
              placeholderTextColor={muted}
              value={query}
              onChangeText={search}
              style={s.input}
            />
          </View>
          <Text sub>AI Gateway · Estimated times and USD rates</Text>
          {!matches.length && <Text>No matching models for this input.</Text>}
          {matches.map((m) => (
            <Tap
              key={m.name}
              selected={m === d.model}
              label={[
                m.name,
                m.provider,
                m.description,
                m.inputs.join(' or '),
                `to ${m.output}`,
                `${m.seconds} seconds`,
                price({
                  ...d,
                  model: m,
                  values: m === d.model ? d.values : {},
                }),
              ].join(', ')}
              style={[
                s.panel,
                {
                  borderWidth: 1,
                  borderColor: m === d.model ? lime : line,
                  gap: 6,
                },
              ]}
              onPress={() => {
                if (d.model !== m) change({ model: m, values: {} });
                close();
              }}
            >
              <View style={s.between}>
                <Text style={[s.label, s.fill]}>{m.name}</Text>
                {m === d.model && <Icon name="check" size={18} color={lime} />}
              </View>
              <Text sub>
                {m.provider} · {m.inputs.join(' / ')} → {m.output}
              </Text>
              <Text>{m.description}</Text>
              <Text sub>
                ~{m.seconds}s ·{' '}
                {m.options.Duration
                  ? ((m === d.model ? d.values.Duration : undefined) ??
                    m.options.Duration[0])
                  : '1 image'}{' '}
                ·{' '}
                {price({
                  ...d,
                  model: m,
                  values: m === d.model ? d.values : {},
                })}
              </Text>
            </Tap>
          ))}
        </Sheet>
      )}
      {active && (
        <Sheet title={active.field} close={close}>
          {active.choices.map((choice) => (
            <Tap
              key={choice}
              label={choice}
              selected={active.value === choice}
              onPress={() => {
                change({ values: { ...d.values, [active.field]: choice } });
                close();
              }}
              style={[s.panel, s.between]}
            >
              <Text>{choice}</Text>
              {active.value === choice && <Icon name="check" color={lime} />}
            </Tap>
          ))}
        </Sheet>
      )}
      {(picker === 'Reference' ||
        picker === 'Location' ||
        picker === 'Source') && (
        <Sheet
          title={picker === 'Source' ? 'Sample clips' : 'Sample images'}
          close={close}
        >
          <Text sub>
            {picker === 'Source' ? 'Clips use poster frames. ' : ''}
            {isSwap
              ? 'Local examples only.'
              : 'Selected images are sent with generation requests.'}
          </Text>
          <View style={s.wrap}>
            {(picker === 'Source' ? clips : photoNames).map((photo) => (
              <Tap
                key={photo}
                label={`Select sample ${photo}`}
                style={{
                  width: '31%',
                  aspectRatio: 0.85,
                  borderRadius: 14,
                  overflow: 'hidden',
                }}
                onPress={() => {
                  if (picker === 'Source') change({ source: photo });
                  else if (picker === 'Location') change({ location: photo });
                  else
                    change({
                      reference: photo,
                      uri: undefined,
                      mode: 'Image',
                      values: {},
                    });
                  close();
                }}
              >
                <Media photo={photo} shade={false} />
                {picker === 'Source' && (
                  <View style={s.center}>
                    <Icon name="play" />
                  </View>
                )}
              </Tap>
            ))}
          </View>
        </Sheet>
      )}
    </>
  );
}
