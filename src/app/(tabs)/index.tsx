import { Explore } from '../../Explore';
import { useStudio } from '../../studio';
import { Frame } from '../../ui';
export default function Home() {
  const { go } = useStudio();
  return (
    <Frame tab>
      <Explore go={go} />
    </Frame>
  );
}
