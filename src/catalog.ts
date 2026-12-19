import {
  draft,
  type Draft,
  type Photo,
  type JobState,
  type Job,
  type Category,
  type Output,
} from '../shared/studio';
export * from '../shared/studio';
export const photos = {
  watch: require('../assets/photos/watch.jpg'),
  sneaker: require('../assets/photos/sneaker.jpg'),
  perfume: require('../assets/photos/perfume.jpg'),
  headset: require('../assets/photos/headset.jpg'),
  coffee: require('../assets/photos/coffee.jpg'),
  citrus: require('../assets/photos/citrus.jpg'),
  car: require('../assets/photos/car.jpg'),
  forest: require('../assets/photos/forest.jpg'),
  surf: require('../assets/photos/surf.jpg'),
  snow: require('../assets/photos/snow.jpg'),
  city: require('../assets/photos/city.jpg'),
  road: require('../assets/photos/road.jpg'),
  moon: require('../assets/photos/moon.jpg'),
  jelly: require('../assets/photos/jelly.jpg'),
  cat: require('../assets/photos/cat.jpg'),
  bloom: require('../assets/photos/bloom.jpg'),
  balloon: require('../assets/photos/balloon.jpg'),
  cosmos: require('../assets/photos/cosmos.jpg'),

  flash: require('../assets/photos/flash.jpg'),
  lake: require('../assets/photos/lake.jpg'),
  pulse: require('../assets/photos/pulse.jpg'),
  prism: require('../assets/photos/prism.jpg'),
  float: require('../assets/photos/float.jpg'),
  nova: require('../assets/photos/nova.jpg'),
  skyline: require('../assets/photos/skyline.jpg'),
  desert: require('../assets/photos/desert.jpg'),
  tower: require('../assets/photos/tower.jpg'),
  wave: require('../assets/photos/wave.jpg'),
  studio: require('../assets/photos/studio.jpg'),
  portrait: require('../assets/photos/portrait.jpg'),
  haze: require('../assets/photos/haze.jpg'),
  stars: require('../assets/photos/stars.jpg'),
  rose: require('../assets/photos/rose.jpg'),
  fashion: require('../assets/photos/fashion.jpg'),
} satisfies Record<Photo, number>;
function sample(
  photo: Photo,
  title: string,
  prompt: string,
  flow: Output,
  state: JobState = 'Complete',
): Job {
  const input = draft(flow);
  input.prompt = prompt;
  return { id: photo, title, draft: input, state, photo };
}
export const examples = [
  sample(
    'cat',
    'Cloud commuter',
    'A cat floating between clouds beside tiny colorful cars, playful surreal photography.',
    'Image',
  ),
  sample(
    'watch',
    'Silver hour',
    'A razor-thin stripe of light crosses a silver watch on a white sweep.',
    'Video',
  ),
  sample(
    'forest',
    'Lantern trail',
    'A forest path with amber lanterns suspended in the morning mist.',
    'Image',
  ),
  sample(
    'balloon',
    'Upward drift',
    'Track a bright balloon as it rises above a pastel valley.',
    'Video',
  ),
  sample(
    'citrus',
    'Fresh cut',
    'Two tangerines in soft morning light, minimalist still life.',
    'Image',
  ),
  sample(
    'car',
    'Midnight run',
    'Low pursuit shot following a dark sports car along an empty highway.',
    'Video',
  ),
  sample(
    'haze',
    'Morning layers',
    'A quiet sea of mountain ridges in mist, pale dawn light.',
    'Video',
    'Processing',
  ),
  sample(
    'rose',
    'Dusty rose',
    'A studio portrait against a warm rose backdrop.',
    'Image',
    'Queued',
  ),
  sample(
    'portrait',
    'Velvet light',
    'Side-lit portrait with soft shadows and a dark backdrop.',
    'Image',
  ),
  sample(
    'wave',
    'Blue hour',
    'Glide just above the water at twilight.',
    'Video',
  ),
  sample(
    'skyline',
    'Manhattan',
    'Late afternoon light falling across the city.',
    'Image',
    'Failed',
  ),
  sample(
    'stars',
    'Night drift',
    'Slow push toward a sailboat under the Milky Way.',
    'Video',
  ),
  sample(
    'fashion',
    'Street style',
    'Bold red coat and angular sunglasses in late sun.',
    'Image',
  ),
  sample(
    'desert',
    'Red canyon',
    'A road disappears between red sandstone cliffs.',
    'Video',
  ),
];
export type Route =
  | { screen: 'Explore' | 'Create' | 'Library' | 'Profile' }
  | { screen: 'Gallery'; category?: Category }
  | { screen: 'Composer'; draft: Draft }
  | { screen: 'Result'; job: Job };
// Remaining integration.
export interface StudioPorts {
  telemetry: { capture: (error: Error, screen: Route['screen']) => void }; // Sentry
}
