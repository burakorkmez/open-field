import { Profile } from '../Profile';
import { useStudio, back } from '../studio';
import { Frame } from '../ui';
export default function Settings() {
  const { samples, setSamples } = useStudio();
  return (
    <Frame>
      <Profile samples={samples} setSamples={setSamples} back={back} />
    </Frame>
  );
}
