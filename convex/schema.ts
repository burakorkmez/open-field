import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';
import { categories, photoNames } from '../shared/studio';

const photo = v.union(...photoNames.map((name) => v.literal(name)));
const option = v.optional(v.string());
export const input = v.object({
  flow: v.union(
    v.literal('Image'),
    v.literal('Video'),
    v.literal('Effect'),
    v.literal('Swap'),
  ),
  mode: v.union(v.literal('Image'), v.literal('Text')),
  prompt: v.string(),
  model: option,
  preset: option,
  source: v.optional(photo),
  reference: v.optional(photo),
  location: v.optional(photo),
  values: v.object({
    Aspect: option,
    Quality: option,
    Resolution: option,
    Batch: option,
    Duration: option,
    Audio: option,
  }),
});

export const preferences = v.object({
  format: v.union(v.literal('Image'), v.literal('Video')),
  category: v.union(...categories.map((category) => v.literal(category))),
});

export default defineSchema({
  profiles: defineTable({
    owner: v.string(),
    name: v.string(),
    samples: v.boolean(),
    preferences: v.optional(preferences),
  }).index('by_owner', ['owner']),
  demos: defineTable({
    live: v.optional(v.boolean()),
    referenceId: v.optional(v.id('_storage')),
    output: v.optional(v.id('_storage')),
    error: v.optional(v.string()),
    owner: v.string(),
    input,
    state: v.union(
      v.literal('Queued'),
      v.literal('Processing'),
      v.literal('Complete'),
      v.literal('Failed'),
    ),
  })
    .index('by_owner', ['owner'])
    .index('by_queue', ['live', 'state']),
});
