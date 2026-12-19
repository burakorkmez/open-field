import * as Sentry from '@sentry/react-native';
import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';
import { expo } from '../app.json';

const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
const nativeBuild =
  (Platform.OS === 'ios' || Platform.OS === 'android') && !isRunningInExpoGo();

// Expo Router 58 no longer exports the private router-store module.
export const navigationIntegration = Sentry.reactNavigationIntegration({
  enableTimeToInitialDisplay: nativeBuild,
});

if (dsn) {
  Sentry.init({
    dsn,
    environment: __DEV__ ? 'development' : 'production',
    release: `${expo.slug}@${expo.version}`,
    sendDefaultPii: false,
    enableLogs: true,
    logsOrigin: 'js',
    enableAutoConsoleLogs: false,
    tracesSampleRate: __DEV__ ? 1 : 0.1,
    enableNativeFramesTracking: nativeBuild,
    replaysSessionSampleRate: nativeBuild ? (__DEV__ ? 1 : 0.1) : 0,
    replaysOnErrorSampleRate: nativeBuild ? 1 : 0,
    integrations: [
      navigationIntegration,
      ...(nativeBuild
        ? [
            Sentry.mobileReplayIntegration({
              maskAllText: false,
              maskAllImages: false,
              maskAllVectors: false,
              networkCaptureBodies: false,
            }),
          ]
        : []),
    ],
    // Avoid recording auth redirects, media URLs, console payloads and input.
    beforeBreadcrumb(crumb) {
      return ['console', 'fetch', 'xhr', 'http', 'ui.input'].includes(
        crumb.category ?? '',
      )
        ? null
        : crumb;
    },
    beforeSend(event) {
      delete event.user;
      delete event.request;
      return event;
    },
  });
}

export function reportSubmissionFailure(flow: string) {
  // Provider errors can include user prompts or signed URLs.
  Sentry.logger.error('Studio submission failed', { flow });
  Sentry.captureException(new Error('Studio submission failed'), {
    tags: { flow },
  });
}

export const wrapRoot = Sentry.wrap;
