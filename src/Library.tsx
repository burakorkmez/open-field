import { VideoView, useVideoPlayer } from 'expo-video';
import { useStudio } from './studio';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  StyleSheet,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import { draft, price, settings, type Job } from './catalog';
import type { Go } from './Explore';
import {
  Button,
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
function Clip({ uri }: { uri: string }) {
  const player = useVideoPlayer(uri);
  return (
    <VideoView
      style={{ width: '100%', aspectRatio: 1, backgroundColor: 'black' }}
      player={player}
      nativeControls
      contentFit="contain"
    />
  );
}
const pending = (job: Job) =>
  job.state === 'Queued' || job.state === 'Processing';
function Status({ job }: { job: Job }) {
  return (
    <View
      style={[
        s.row,
        {
          alignSelf: 'flex-start',
          backgroundColor: '#101014DE',
          padding: 8,
          borderRadius: 16,
          gap: 5,
        },
      ]}
    >
      {pending(job) ? (
        <ActivityIndicator size="small" color={lime} />
      ) : (
        <Icon name={job.draft.flow === 'Image' ? 'image' : 'video'} size={15} />
      )}
      <Text
        style={{
          fontSize: 12,
          color: job.state === 'Failed' ? '#FFAF9D' : 'white',
        }}
      >
        {!job.live ? 'Demo · ' : ''}
        {job.state === 'Complete'
          ? job.draft.flow === 'Image'
            ? 'Image'
            : 'Video'
          : job.state}
      </Text>
    </View>
  );
}
export function Library({
  jobs,
  filter,
  select,
  go,
}: {
  jobs: Job[];
  filter: string;
  select: (f: string) => void;
  go: Go;
}) {
  const w = (Math.min(useWindowDimensions().width, 720) - 48) / 2;
  const { ready, loadMore, loadingHistory } = useStudio();
  const results = jobs.filter(
    (j) =>
      filter === 'All' ||
      (filter === 'Pending'
        ? pending(j)
        : filter === 'Failed'
          ? j.state === 'Failed'
          : filter === 'Images'
            ? j.draft.flow === 'Image'
            : j.draft.flow !== 'Image'),
  );
  return (
    <>
      <Header title="Library">
        <Tap
          label="Profile and settings"
          onPress={() => go({ screen: 'Profile' })}
          style={s.round}
        >
          <Icon name="user" />
        </Tap>
      </Header>
      <View style={{ paddingHorizontal: 18 }}>
        <Chips
          items={['All', 'Images', 'Videos', 'Pending', 'Failed']}
          value={filter}
          onChange={select}
        />
      </View>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[s.page, s.tabEnd, { paddingTop: 15 }]}
      >
        <Text sub>
          {ready ? 'Your private library' : 'Connecting to your library…'}
        </Text>
        {loadingHistory && <ActivityIndicator color={lime} />}
        <View style={[s.wrap, { gap: 12, alignItems: 'stretch' }]}>
          {results.map((job) => (
            <Tap
              label={`${job.title}, ${job.state}`}
              key={job.id}
              onPress={() => go({ screen: 'Result', job })}
              style={{
                width: w,
                minHeight: w * 1.23,
                borderRadius: 18,
                overflow: 'hidden',
                padding: 10,
                justifyContent: 'space-between',
                gap: 18,
                backgroundColor: '#1E2025',
              }}
            >
              {job.live ? (
                job.url && job.draft.flow === 'Image' ? (
                  <Image
                    source={{ uri: job.url }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : job.url ? (
                  <View style={StyleSheet.absoluteFill}>
                    <View style={[s.center, s.fill]}>
                      <Icon name="play" size={38} />
                    </View>
                  </View>
                ) : null
              ) : (
                !pending(job) && <Media photo={job.photo} />
              )}
              <Status job={job} />
              {pending(job) && (
                <View style={{ gap: 6 }}>
                  <View
                    style={{
                      height: 8,
                      borderRadius: 8,
                      backgroundColor: '#36383D',
                    }}
                  />
                  <View
                    style={{
                      height: 8,
                      borderRadius: 8,
                      backgroundColor: '#36383D',
                      width: '62%',
                    }}
                  />
                </View>
              )}
              <Text
                style={[
                  s.label,
                  job.live && {
                    backgroundColor: '#101014CB',
                    padding: 5,
                    borderRadius: 8,
                  },
                ]}
              >
                {job.title}
              </Text>
            </Tap>
          ))}
        </View>
        {loadMore && <Button label="Load older creations" onPress={loadMore} />}
        {!loadingHistory && !loadMore && !results.length && (
          <View style={[s.center, { gap: 16, paddingTop: 70 }]}>
            <Icon name="library" size={42} color={muted} />
            <Text style={s.section}>
              {filter === 'Pending'
                ? 'Nothing in progress'
                : 'Nothing here yet'}
            </Text>
            <Button
              label="Create something"
              onPress={() => go({ screen: 'Create' })}
              primary
            />
          </View>
        )}
      </ScrollView>
    </>
  );
}
export function Result({
  job,
  go,
  back,
}: {
  job: Job;
  go: Go;
  back: () => void;
}) {
  const d = job.draft;
  const reuseImage = (flow: 'Video' | 'Image') => ({
    ...draft(flow, undefined, job.photo),
    ...(job.url ? { reference: undefined, uri: job.url } : {}),
  });
  const complete = job.state === 'Complete';
  const mock = () =>
    Alert.alert(
      'Sample preview',
      'Sharing and downloads are unavailable in this UI demo.',
    );
  return (
    <>
      <Header back={back} title={job.title} />
      <ScrollView contentContainerStyle={s.page}>
        {job.live && job.url ? (
          <>
            {d.flow === 'Image' ? (
              <Image
                source={{ uri: job.url }}
                accessibilityLabel={d.prompt}
                resizeMode="contain"
                style={{ width: '100%', aspectRatio: 1 }}
              />
            ) : (
              <Clip uri={job.url} />
            )}
            <Button
              label="Open original"
              icon="download"
              onPress={() => {
                if (job.url)
                  void Linking.openURL(job.url).catch(() =>
                    Alert.alert('Cannot open this file.'),
                  );
              }}
            />
          </>
        ) : (
          <View
            style={{
              aspectRatio: 1,
              overflow: 'hidden',
              borderRadius: 22,
              padding: 16,
              justifyContent: 'space-between',
              backgroundColor: '#222329',
            }}
          >
            {!job.live && !pending(job) && (
              <Media
                photo={job.photo}
                animate={complete && d.flow !== 'Image'}
              />
            )}
            <Status job={job} />
            <Text>
              {job.live
                ? (job.error ??
                  'You can leave this screen and check Library later.')
                : pending(job)
                  ? 'Simulated job · No AI request'
                  : complete
                    ? 'Sample preview · No AI output'
                    : 'Example error · Rendering timed out'}
            </Text>
          </View>
        )}
        {!job.live && complete && (
          <View style={s.wrap}>
            <Button label="Download" icon="download" onPress={mock} />
            <Button label="Share" icon="share" onPress={mock} />
          </View>
        )}
        <View style={s.panel}>
          <Text sub>Prompt</Text>
          <Text>
            {[d.preset?.description, d.prompt].filter(Boolean).join(' ') ||
              'No prompt added'}
          </Text>
          <Text sub>Model</Text>
          <Text>
            {d.model?.name ?? 'Character Swap · Provider unconfirmed'}
          </Text>
          <Text sub>
            {[
              ...settings(d).map((v) => `${v.field} ${v.value}`),
              job.live ? price(d) : 'Demo',
            ].join('   ·   ')}
          </Text>
        </View>
        {complete && d.flow === 'Image' && (
          <>
            <Button
              label="Animate image"
              primary
              icon="video"
              onPress={() =>
                go({
                  screen: 'Composer',
                  draft: reuseImage('Video'),
                })
              }
            />
            <Button
              label="Use as reference"
              icon="image"
              onPress={() =>
                go({
                  screen: 'Composer',
                  draft: reuseImage('Image'),
                })
              }
            />
          </>
        )}
        <Button
          label={job.state === 'Failed' ? 'Review and retry' : 'Reuse settings'}
          icon="tune"
          onPress={() =>
            go({
              screen: 'Composer',
              draft:
                job.live || d.flow === 'Swap'
                  ? d
                  : {
                      ...draft(d.flow, d.preset, d.reference),
                      prompt: d.prompt,
                    },
            })
          }
        />
      </ScrollView>
    </>
  );
}
