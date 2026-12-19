import { reportSubmissionFailure } from '../monitoring';
import { useState } from 'react';
import { Alert } from 'react-native';
import { router, useNavigation } from 'expo-router';
import { Composer } from '../Composer';
import { useStudio, back } from '../studio';
import { ConvexError } from 'convex/values';
import { price, draft } from '../catalog';
import { Frame } from '../ui';

export default function Compose() {
  const { seed, submit } = useStudio();
  const navigation = useNavigation();
  const [value, update] = useState(() => seed ?? draft('Image'));
  const [busy, setBusy] = useState(false);
  async function generate() {
    if (busy) return;
    setBusy(true);
    try {
      const id = await submit(value);
      if (navigation.isFocused())
        router.push({ pathname: '/result', params: { id } });
    } catch (error) {
      if (!(error instanceof ConvexError)) reportSubmissionFailure(value.flow);
      Alert.alert(
        'Could not submit',
        error instanceof ConvexError
          ? String(error.data)
          : 'Check your connection and Library before retrying.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <Frame>
      <Composer
        busy={busy}
        value={value}
        update={update}
        back={back}
        submit={() =>
          value.flow === 'Swap'
            ? generate()
            : Alert.alert(
                `Generate with ${value.model?.name}?`,
                'Your prompt and any selected image will be sent to AI Gateway and the model provider. Estimated cost ' +
                  price(value) +
                  ' from the shared development balance.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Generate', onPress: generate },
                ],
              )
        }
      />
    </Frame>
  );
}
