import { Library } from '../../Library';
import { useStudio } from '../../studio';
import { Frame } from '../../ui';
export default function Collection() {
  const { go, jobs, filter, select } = useStudio();
  return (
    <Frame tab>
      <Library jobs={jobs} go={go} filter={filter} select={select} />
    </Frame>
  );
}
