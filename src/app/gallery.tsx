import { useLocalSearchParams } from 'expo-router';
import { Gallery } from '../Explore';
import { useStudio, back } from '../studio';
import { categories } from '../catalog';
import { Frame } from '../ui';
export default function Presets() {
  const { go } = useStudio();
  const { category } = useLocalSearchParams();
  return (
    <Frame>
      <Gallery
        initial={categories.find((c) => c === category)}
        go={go}
        back={back}
      />
    </Frame>
  );
}
