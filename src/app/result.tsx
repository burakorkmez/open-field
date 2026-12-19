import { ActivityIndicator } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { Result } from '../Library';
import { useStudio, back } from '../studio';
import { Frame, lime } from '../ui';
export default function Detail() {
  const { go, jobs, loadingHistory, isLoading } = useStudio();
  const { id } = useLocalSearchParams();
  const job = jobs.find((j) => j.id === id);
  if (!job && (loadingHistory || isLoading))
    return (
      <Frame>
        <ActivityIndicator color={lime} />
      </Frame>
    );
  if (!job) return <Redirect href="/library" />;
  return (
    <Frame>
      <Result job={job} go={go} back={back} />
    </Frame>
  );
}
