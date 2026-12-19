export const photoNames = [
  'watch',
  'sneaker',
  'perfume',
  'headset',
  'coffee',
  'citrus',
  'car',
  'forest',
  'surf',
  'snow',
  'city',
  'road',
  'moon',
  'jelly',
  'cat',
  'bloom',
  'balloon',
  'cosmos',
  'flash',
  'lake',
  'pulse',
  'prism',
  'float',
  'nova',
  'skyline',
  'desert',
  'tower',
  'wave',
  'studio',
  'portrait',
  'haze',
  'stars',
  'rose',
  'fashion',
] as const;
export type Photo = (typeof photoNames)[number];
export type Output = 'Image' | 'Video';
export type Flow = Output | 'Effect' | 'Swap';
export const categories = [
  'Viral effects',
  'Camera moves',
  'Product shots',
  'Dream worlds',
] as const;
export type Category = (typeof categories)[number];
export type Field =
  'Aspect' | 'Quality' | 'Resolution' | 'Batch' | 'Duration' | 'Audio';
export type Options = Partial<Record<Field, string[]>>;
export interface Model {
  name: string;
  provider: string;
  description: string;
  output: Output;
  inputs: string[];
  seconds: number;
  credits: number;
  gatewayId?: string;
  resolution?: '1280x720';
  options: Options;
}
const aspect = ['9:16', '16:9', '1:1'];
const still: Options = {
  Aspect: ['1:1', '9:16', '16:9', '4:5'],
  Quality: ['Standard', 'High'],
  Resolution: ['1K', '2K'],
  Batch: ['1', '2', '3', '4'],
};
const motion: Options = {
  Duration: ['5s', '10s'],
  Aspect: aspect,
  Resolution: ['720p', '1080p'],
};

function image(
  name: string,
  provider: string,
  description: string,
  credits: number,
  seconds: number,
  reference = true,
  options = still,
): Model {
  return {
    name,
    provider,
    description,
    output: 'Image',
    inputs: reference ? ['Text', 'Image'] : ['Text'],
    seconds,
    credits,
    options,
  };
}
function video(
  name: string,
  provider: string,
  description: string,
  credits: number,
  seconds: number,
  options: Options = motion,
  reference = true,
): Model {
  return {
    name,
    provider,
    description,
    output: 'Video',
    inputs: reference ? ['Text', 'Image'] : ['Text'],
    seconds,
    credits,
    options,
  };
}
const flash = 'Kling 4.0 Flash';
export const models: Model[] = [
  {
    ...image(
      'Grok Imagine Image',
      'xAI',
      'Stylized illustrations and photo edits',
      20,
      15,
      true,
      { Aspect: aspect },
    ),
    gatewayId: 'spacexai/grok-imagine-image',
  },
  {
    ...image(
      'Seedream 5.0 Lite',
      'ByteDance',
      'Detailed scenes and reference edits',
      35,
      25,
      true,
      { Aspect: aspect },
    ),
    gatewayId: 'bytedance/seedream-5.0-lite',
  },
  {
    ...image(
      'Recraft V4.1 Flash V2',
      'Recraft',
      'Fast text-to-image concepts',
      7,
      10,
      false,
      {},
    ),
    gatewayId: 'recraft/recraft-v4.1-flash-v2',
  },
  {
    ...video(
      flash,
      'Kling AI',
      '720p clips from text or a first frame',
      94,
      90,
      { Duration: ['3s', '5s'], Aspect: ['9:16', '16:9'] },
    ),
    gatewayId: 'klingai/kling-4.0-flash',
  },

  {
    ...image(
      'Muse Image 2.0',
      'Meta',
      'Clean lettering and consistent product edits',
      10,
      18,
      true,
      { Aspect: aspect },
    ),
    gatewayId: 'meta/muse-image-2.0',
  },
  {
    ...image(
      'FLUX 3.1 Image',
      'Black Forest Labs',
      'Fine textures, typography and reference editing',
      15,
      22,
      true,
      {},
    ),
    gatewayId: 'bfl/flux-3.1-image',
  },
  {
    ...image(
      'Seedream 5.5',
      'ByteDance',
      'Precise art direction and consistent subjects',
      35,
      24,
      true,
      {},
    ),
    gatewayId: 'bytedance/seedream-5.5',
  },
  {
    ...image(
      'FLUX 1.1 Pro',
      'Black Forest Labs',
      'Natural light and photographic detail',
      40,
      20,
      false,
      {},
    ),
    gatewayId: 'bfl/flux-pro-1.1',
  },
  {
    ...video(
      'Grok Imagine Video',
      'xAI',
      'Short motion studies with sound',
      70,
      55,
      { Duration: ['3s', '5s'], Aspect: aspect },
    ),
    gatewayId: 'spacexai/grok-imagine-video',
  },
  {
    ...video('Muse Video 2.0', 'Meta', '720p storytelling with audio', 80, 60, {
      Duration: ['4s', '5s'],
    }),
    gatewayId: 'meta/muse-video-2.0',
  },
  {
    ...video(
      'FLUX 3.1 Video',
      'Black Forest Labs',
      'Five-second shots with synchronized audio',
      65,
      75,
      { Duration: ['5s'] },
    ),
    gatewayId: 'bfl/flux-3.1-video',
    resolution: '1280x720',
  },
  {
    ...video(
      'Happy Wan',
      'Alibaba',
      'Fast motion and image animation',
      100,
      55,
      { Duration: ['3s', '5s'] },
    ),
    gatewayId: 'alibaba/happywan',
    resolution: '1280x720',
  },
  {
    ...video(
      'Kling 4.5 Preview',
      'Kling AI',
      'Cinematic motion with native audio',
      246,
      85,
      { Duration: ['3s', '5s'] },
    ),
    gatewayId: 'klingai/kling-4.5-preview',
  },
  // Token pricing. Budget estimate at 720p, 24 fps and $11.70 per million tokens.
  {
    ...video(
      'Seedance 2.6',
      'ByteDance',
      'Complex camera choreography · token-based pricing',
      253,
      95,
      { Duration: ['4s', '5s'], Aspect: ['9:16', '16:9'] },
    ),
    gatewayId: 'bytedance/seedance-2.6',
    resolution: '1280x720',
  },
  // Historical demos only.
  image(
    'Nano Banana',
    'Google',
    'Remix photos with a short instruction',
    5,
    12,
    true,
    { Aspect: aspect, Resolution: ['1K', '2K'] },
  ),
  image('Seedream', 'ByteDance', 'Layered scenes and detailed textures', 6, 20),
  image('GPT Image', 'OpenAI', 'Follow complex art direction', 9, 35),
  image(
    'FLUX Image',
    'Black Forest Labs',
    'Natural colors and fine detail',
    4,
    14,
  ),
  image('Kling Image', 'Kuaishou', 'Stylized fashion photography', 5, 22),
  image('Ideogram', 'Ideogram', 'Lettering and poster concepts', 6, 24, false, {
    Aspect: aspect,
    Batch: ['1', '2'],
  }),
  image('Recraft', 'Recraft', 'Graphic shapes and illustration', 4, 15, false, {
    Aspect: aspect,
  }),
  image('Gemini Image', 'Google', 'Visual variations from a reference', 5, 16),
  video(
    'Grok Video',
    'xAI',
    'Short clips from a description',
    24,
    40,
    motion,
    false,
  ),
];
export interface Preset {
  title: string;
  photo: Photo;
  category: Category;
  description: string;
}
function effect(
  title: string,
  photo: Photo,
  description: string,
  category: Category = 'Viral effects',
): Preset {
  return { title, photo, description, category };
}
export const presets: Preset[] = [
  effect(
    'Cloud courier',
    'cat',
    'Lift the subject into a sky of soft clouds. Tiny colorful cars cruise past on either side as the camera floats alongside. Keep the subject recognizable.',
  ),
  effect(
    'Petal storm',
    'bloom',
    'Freeze the subject as golden petals spiral up around it. One petal briefly brushes the lens before the scene clears.',
  ),
  effect(
    'Ink bloom',
    'jelly',
    'Release a plume of violet ink behind the subject. Let the rippling tendrils wrap the frame without obscuring the center.',
  ),
  effect(
    'Time tunnel',
    'city',
    'Hold the center steady as the street bends into concentric rings of passing neon lights. Snap back into focus.',
  ),
  effect(
    'Chase cam',
    'car',
    'Track the subject from low behind, matching its speed. Keep it sharp while the road streaks past the lens.',
    'Camera moves',
  ),
  effect(
    'Barrel roll',
    'surf',
    'Roll the camera once around the optical axis in a smooth sweeping motion, landing upright on the subject.',
    'Camera moves',
  ),
  effect(
    'Dolly zoom',
    'forest',
    'Move forward while zooming out at the same speed. Keep the subject fixed in size as the background stretches away.',
    'Camera moves',
  ),
  effect(
    'Light sweep',
    'watch',
    'Hold a macro view of the product. Sweep a narrow ribbon of white light across its edges, finishing on a crisp still hero frame.',
    'Product shots',
  ),
  effect(
    'Air drop',
    'sneaker',
    'Suspend the product midair, slowly spin it a quarter turn, then land it softly with a ring of colored dust. Keep its design intact.',
    'Product shots',
  ),
  effect(
    'Glass halo',
    'perfume',
    'Drift closer as a ring of refracted light crosses the glass. Keep the label legible and finish with a clean centered packshot.',
    'Product shots',
  ),
  effect(
    'Studio spin',
    'headset',
    'Orbit the product on a seamless studio background. Preserve its silhouette and let the shadow follow the camera.',
    'Product shots',
  ),
  effect(
    'Bean burst',
    'coffee',
    'Launch a handful of coffee beans in a slow motion arc. Follow one bean in sharp focus, with warm backlight on the others.',
    'Product shots',
  ),
  effect(
    'Citrus splash',
    'citrus',
    'Send a sparkling arc of water over the fruit. Freeze on the droplets suspended in soft daylight.',
    'Product shots',
  ),
  effect(
    'Lunar rise',
    'moon',
    'Reveal a vast silver moon rising behind the subject. Cool light creeps across the foreground as the camera gently moves back.',
    'Dream worlds',
  ),
  effect(
    'Floating isles',
    'snow',
    'Lift the distant landscape into floating islands above the lake, trailing waterfalls and mist. Keep the foreground still.',
    'Dream worlds',
  ),
  effect(
    'Sky parade',
    'balloon',
    'Fill the sky with miniature hot air balloons drifting upward at different speeds. Follow one into the sunlight.',
    'Dream worlds',
  ),
  effect(
    'Gravity shift',
    'cosmos',
    'Turn the ground into the curved horizon of Earth. Pull back into orbit as the sun appears at the rim.',
    'Dream worlds',
  ),
  effect(
    'Mirror realm',
    'road',
    'Reflect the landscape above the horizon and glide through the gap between the two worlds. Finish with a single ripple.',
    'Dream worlds',
  ),
  effect(
    'Flash Frame',
    'flash',
    'Freeze the scene in a burst of paparazzi flashes.',
  ),
  effect(
    'Prism shift',
    'prism',
    'Split the light into shifting bands of color.',
  ),
  effect('Free fall', 'float', 'Float above the street in slow motion.'),
  effect('Neon rush', 'pulse', 'Stretch city lights into electric trails.'),
  effect('Starburst', 'nova', 'Dissolve the scene into stardust.'),
  effect('Cover shot', 'fashion', 'Step into a high-fashion campaign.'),
  effect('Afterglow', 'stars', 'Turn daylight into a sky full of stars.'),
  effect(
    'Aerial pullback',
    'lake',
    'Glide up and back to reveal the landscape.',
    'Camera moves',
  ),
  effect(
    'Crash zoom',
    'studio',
    'Snap from a wide frame to a tight portrait.',
    'Camera moves',
  ),
  effect(
    'Hyperlapse',
    'desert',
    'Race forward through the landscape.',
    'Camera moves',
  ),
  effect(
    'Skyward tilt',
    'tower',
    'Tilt up from street level toward the sky.',
    'Camera moves',
  ),
  effect(
    'Low glide',
    'wave',
    'Skim the surface with a low tracking shot.',
    'Camera moves',
  ),
  effect(
    'City orbit',
    'skyline',
    'Circle the skyline in one sweeping move.',
    'Camera moves',
  ),
];

export type Draft = {
  flow: Flow;
  preset?: Preset;
  prompt: string;
  reference?: Photo;
  uri?: string;
  source?: Photo;
  location?: Photo;
  model?: Model;
  mode: 'Text' | 'Image';
  values: Partial<Record<Field, string>>;
};
export function compatible(d: Draft) {
  return models.filter((m) => {
    if (!m.gatewayId) return false;
    if (d.flow === 'Effect')
      return m.output === 'Video' && m.inputs.includes('Image') && !!d.preset;
    return m.output === d.flow && m.inputs.includes(d.mode);
  });
}
export function draft(flow: Flow, preset?: Preset, reference?: Photo): Draft {
  const d: Draft = {
    flow,
    preset,
    reference,
    mode: reference ? 'Image' : 'Text',
    prompt: '',
    values: {},
  };
  d.model = compatible(d)[0];
  return d;
}
export function settings(d: Draft) {
  const options = d.model?.options ?? {};
  const fields = (Object.keys(options) as Field[])
    .filter(
      (f) => !(d.flow === 'Video' && d.mode === 'Image' && f === 'Aspect'),
    )
    .filter(
      (f) => d.flow !== 'Effect' || f === 'Duration' || f === 'Resolution',
    );
  return fields.map((field) => {
    const choices = options[field] ?? [];
    return { field, choices, value: d.values[field] ?? choices[0] };
  });
}
// Gateway catalogue rates in thousandths of a dollar. Reserve the higher video rate.
export function duration(model: Model | undefined, selected?: string) {
  return parseInt(selected ?? model?.options.Duration?.[0] ?? '3s', 10);
}
export function mills(d: Draft) {
  return (
    (d.model?.credits ?? 0) *
    (d.model?.output === 'Video' ? duration(d.model, d.values.Duration) : 1)
  );
}
export function price(d: Draft) {
  return `≈ $${(mills(d) / 1000).toFixed(3)}`;
}
export function validation(d: Draft) {
  if (d.flow === 'Swap' && (!d.source || !d.reference))
    return 'Choose a source video and a character image.';
  if ((d.flow === 'Effect' || d.mode === 'Image') && !d.reference && !d.uri)
    return 'Choose a starting image.';
  if ((d.flow === 'Image' || d.flow === 'Video') && !d.prompt.trim())
    return 'Enter a prompt to generate.';
  return '';
}
export type JobState = 'Queued' | 'Processing' | 'Complete' | 'Failed';
export interface Job {
  live?: boolean;
  url?: string | null;
  error?: string;
  id: string;
  state: JobState;
  photo: Photo;
  title: string;
  draft: Draft;
}
