import { useSSO } from '@clerk/expo';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import { Frame, Header, Media, Tap, Text, s } from '../ui';

const logos = {
  Google: require('../../assets/icons/google.png'),
  Apple: require('../../assets/icons/apple.png'),
};

export default function SignIn() {
  const { height } = useWindowDimensions();
  const { startSSOFlow } = useSSO();
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  async function login(provider: 'Google' | 'Apple') {
    if (busy) return;
    setBusy(provider);
    setError('');
    try {
      const { createdSessionId, setActive, authSessionResult } =
        await startSSOFlow({
          strategy: provider === 'Google' ? 'oauth_google' : 'oauth_apple',
        });
      if (createdSessionId && setActive)
        await setActive({ session: createdSessionId });
      else if (authSessionResult?.type === 'success')
        setError(
          'Sign-in needs another step. Try again or choose the other account provider.',
        );
    } catch {
      setError(
        'Could not connect to ' +
          provider +
          '. Check your connection and try again.',
      );
    } finally {
      setBusy('');
    }
  }
  return (
    <Frame>
      <Header title="Open Field" />
      <ScrollView
        contentContainerStyle={[
          s.page,
          { flexGrow: 1, paddingBottom: 24, gap: 24 },
        ]}
      >
        <View
          style={{
            minHeight: Math.min(440, height * 0.38),
            flexGrow: 1,
            borderRadius: 26,
            overflow: 'hidden',
            padding: 22,
            justifyContent: 'flex-end',
          }}
        >
          <Media photo="lake" />
          <Text
            style={[
              s.title,
              { fontSize: 37, letterSpacing: -1.4, fontWeight: '800' },
            ]}
          >
            Your creative studio
          </Text>
        </View>
        <View style={{ gap: 7 }}>
          <Text style={[s.section, { fontSize: 22 }]}>
            Sign in or create an account
          </Text>
          <Text sub style={{ fontSize: 15, lineHeight: 22 }}>
            Explore effects, create previews and keep your ideas in a private
            library.
          </Text>
        </View>
        <View style={{ gap: 12 }}>
          {(['Google', 'Apple'] as const).map((provider) => {
            const google = provider === 'Google';
            const color = google ? '#151515' : 'white';
            const label = `Continue with ${provider}`;
            return (
              <Tap
                key={provider}
                label={label}
                onPress={() => login(provider)}
                disabled={!!busy}
                style={[
                  s.row,
                  s.center,
                  {
                    minHeight: 56,
                    paddingHorizontal: 14,
                    paddingVertical: 4,
                    borderRadius: 28,
                    backgroundColor: google ? 'white' : 'black',
                    borderColor: google ? 'white' : '#55565a',
                    borderWidth: 1,
                    gap: google ? 11 : 0,
                  },
                ]}
              >
                {busy === provider ? (
                  <ActivityIndicator color={color} />
                ) : (
                  <Image
                    accessible={false}
                    resizeMode="contain"
                    source={logos[provider]}
                    style={{
                      marginLeft: google ? 0 : -12,
                      width: google ? 21 : 45,
                      height: google ? 21 : 45,
                    }}
                  />
                )}
                <Text style={[s.label, { color, flexShrink: 1 }]}>
                  {busy === provider ? 'Connecting…' : label}
                </Text>
              </Tap>
            );
          })}
          {!!error && <Text style={{ color: '#ff9489' }}>{error}</Text>}
        </View>
      </ScrollView>
    </Frame>
  );
}
