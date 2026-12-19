import { navigationIntegration, wrapRoot } from '../monitoring';
import { ClerkProvider, useAuth, useClerk } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { ConvexReactClient, useConvexAuth, useQuery } from 'convex/react';
import { ConvexProviderWithClerk } from 'convex/react-clerk';
import { useEffect } from 'react';
import { Stack, useNavigationContainerRef } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { api } from '../../convex/_generated/api';
import { StudioProvider } from '../studio';
import { Preferences } from '../Preferences';
import { bg, Button, Frame, lime, s, Text } from '../ui';

const key = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;
const url = process.env.EXPO_PUBLIC_CONVEX_URL;
const client = url
  ? new ConvexReactClient(url, { unsavedChangesWarning: false })
  : null;

function Loading() {
  return (
    <Frame>
      <View style={[s.fill, s.center]}>
        <ActivityIndicator
          accessibilityLabel="Loading your studio"
          color={lime}
        />
      </View>
    </Frame>
  );
}

function Routes() {
  const { isLoaded, isSignedIn, sessionId } = useAuth();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const { signOut } = useClerk();
  const profile = useQuery(
    api.studio.profile,
    isSignedIn && isAuthenticated ? {} : 'skip',
  );
  if (!isLoaded) return <Loading />;
  if (isSignedIn) {
    if (isLoading || (isAuthenticated && profile === undefined))
      return <Loading />;
    if (!isAuthenticated)
      return (
        <Frame>
          <View style={[s.page, s.fill, { justifyContent: 'center' }]}>
            <Text style={s.section}>Couldn’t connect to your studio</Text>
            <Button
              label="Sign out and try again"
              onPress={() => void signOut()}
            />
          </View>
        </Frame>
      );
    if (!profile?.preferences)
      return (
        <Frame>
          <Preferences key={sessionId} />
        </Frame>
      );
  }
  return (
    <StudioProvider key={sessionId ?? 'signed-out'}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: bg },
        }}
      >
        <Stack.Protected guard={!isSignedIn} redirectTo="(tabs)">
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
        <Stack.Protected guard={!!isSignedIn} redirectTo="sign-in">
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="compose" />
          <Stack.Screen name="gallery" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="result" />
        </Stack.Protected>
      </Stack>
    </StudioProvider>
  );
}

function Root() {
  const navigationRef = useNavigationContainerRef();
  useEffect(() => {
    if (navigationRef.current && process.env.EXPO_PUBLIC_SENTRY_DSN) {
      navigationIntegration.registerNavigationContainer(navigationRef);
    }
  }, [navigationRef]);
  if (!key || !client)
    return (
      <Frame>
        <Text>
          Set the Clerk publishable key and Convex URL in .env.local and restart
          Expo.
        </Text>
      </Frame>
    );
  return (
    <ClerkProvider publishableKey={key} tokenCache={tokenCache}>
      <ConvexProviderWithClerk client={client} useAuth={useAuth}>
        <StatusBar style="light" />
        <Routes />
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}

export default wrapRoot(Root);
