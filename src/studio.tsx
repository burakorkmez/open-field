import * as Sentry from '@sentry/react-native';
import { reportSubmissionFailure } from './monitoring';
import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { router } from 'expo-router';
import { useAuth } from '@clerk/expo';
import {
  useAction,
  useConvexAuth,
  useQuery,
  useMutation,
  usePaginatedQuery,
} from 'convex/react';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { fetch } from 'expo/fetch';
import { ConvexError } from 'convex/values';
import { Alert } from 'react-native';
import { api } from '../convex/_generated/api';
import {
  photos,
  models,
  presets,
  examples,
  type Draft,
  type Job,
  type Route,
} from './catalog';

export function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

const failedSave = () =>
  Alert.alert('Could not save profile', 'Check your connection and try again.');

function useStudioState() {
  const { isSignedIn } = useAuth();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const ready = !!isSignedIn && isAuthenticated;
  const profile = useQuery(api.studio.profile, ready ? {} : 'skip');
  const saveProfile = useMutation(api.studio.saveProfile);
  const createDemo = useMutation(api.studio.createDemo);
  const generate = useAction(api.jobs.submit);
  const samples = profile?.samples ?? true;
  const [filter, select] = useState('All');
  const { results, status, loadMore } = usePaginatedQuery(
    api.studio.history,
    ready ? {} : 'skip',
    { initialNumItems: 24 },
  );
  const jobs = useMemo(() => {
    const privateJobs: Job[] = ready
      ? results.map(({ id, input, state, live, url, error }) => {
          const preset = presets.find((p) => p.title === input.preset);
          const model = models.find((m) => m.name === input.model);
          return {
            id,
            state,
            live,
            url,
            error,
            draft: { ...input, preset, model },
            photo:
              preset?.photo ??
              input.reference ??
              (input.flow === 'Image' ? 'rose' : 'lake'),
            title:
              preset?.title ??
              (input.flow === 'Swap'
                ? 'Character Swap'
                : `${input.flow} study`),
          };
        })
      : [];
    return samples ? [...privateJobs, ...examples] : privateJobs;
  }, [ready, results, samples]);
  function setSamples(value: boolean) {
    if (ready) void saveProfile({ samples: value }).catch(failedSave);
  }
  // Keep the pending draft outside navigation URLs until the creator submits it.
  const [seed, setSeed] = useState<Draft>();
  function go(route: Route) {
    switch (route.screen) {
      case 'Explore':
        return router.navigate('/');
      case 'Create':
        return router.navigate('/create');
      case 'Library':
        return router.navigate('/library');
      case 'Profile':
        return router.push('/profile');
      case 'Gallery':
        return router.push({
          pathname: '/gallery',
          params: { category: route.category },
        });
      case 'Composer':
        setSeed(route.draft);
        return router.push('/compose');
      case 'Result':
        return router.push({
          pathname: '/result',
          params: { id: route.job.id },
        });
    }
  }
  async function prepareReference({ uri, reference }: Draft) {
    const path =
      uri ??
      (reference
        ? (await Asset.fromModule(photos[reference]).downloadAsync()).localUri
        : undefined);
    let bytes: ArrayBuffer | undefined;
    if (path) {
      if (path.startsWith('https://')) {
        const response = await fetch(path);
        if (!response.ok)
          throw new ConvexError('Unable to load this reference.');
        bytes = await response.arrayBuffer();
      } else bytes = await new File(path).arrayBuffer();
      if (bytes.byteLength > 5242880)
        throw new ConvexError('Choose a JPEG or PNG under 5 MB.');
    }
    return bytes;
  }

  function submit(d: Draft) {
    return Sentry.startSpan(
      {
        name: 'Studio submission',
        op: 'studio.submit',
        forceTransaction: true,
        attributes: { 'studio.flow': d.flow },
      },
      async (parentSpan) => {
        try {
          if (!ready) throw new Error('Account unavailable');
          const { uri, reference, model, preset, ...fields } = d;
          const input = {
            ...fields,
            model: model?.name,
            preset: preset?.title,
          };
          if (d.flow === 'Swap')
            return await Sentry.startSpan(
              { name: 'Save demo', op: 'convex.mutation', parentSpan },
              () => createDemo({ input: { ...input, reference } }),
            );
          const bytes =
            uri || reference
              ? await Sentry.startSpan(
                  {
                    name: 'Prepare reference',
                    op: 'studio.reference',
                    parentSpan,
                  },
                  () => prepareReference(d),
                )
              : undefined;
          const id = await Sentry.startSpan(
            { name: 'Submit generation job', op: 'convex.action', parentSpan },
            () => generate({ input, bytes }),
          );
          select('All');
          return id;
        } catch (error) {
          // Report inside the active trace and preserve the original UI error.
          if (!(error instanceof ConvexError)) reportSubmissionFailure(d.flow);
          throw error;
        }
      },
    );
  }

  return {
    ready,
    isLoading,
    profile,
    loadingHistory: ready && status === 'LoadingFirstPage',
    loadMore:
      ready && status === 'CanLoadMore' ? () => loadMore(24) : undefined,
    samples,
    setSamples,
    jobs,
    filter,
    select,
    go,
    submit,
    seed,
  };
}
const Context = createContext<ReturnType<typeof useStudioState> | null>(null);
export function useStudio() {
  const state = useContext(Context);
  if (!state) throw new Error('Studio provider missing');
  return state;
}
export function StudioProvider({ children }: { children: ReactNode }) {
  const state = useStudioState();
  return <Context.Provider value={state}>{children}</Context.Provider>;
}
