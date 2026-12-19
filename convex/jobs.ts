import { ConvexError, v } from 'convex/values';
import {
  action,
  internalQuery,
  internalMutation,
  env,
} from './_generated/server';
import type { Id } from './_generated/dataModel';
import { internal } from './_generated/api';
import { ensureVideoBalance } from './budget';
import { input } from './schema';
import {
  compatible,
  models,
  presets,
  settings,
  validation,
  type Draft,
} from '../shared/studio';

export const submit = action({
  args: { input, bytes: v.optional(v.bytes()) },
  handler: async (ctx, { input, bytes }): Promise<Id<'demos'>> => {
    const user = await ctx.auth.getUserIdentity();
    if (!user) throw new ConvexError('Please sign in.');
    if (!env.AI_GATEWAY_API_KEY)
      throw new ConvexError('Generation is unavailable.');
    const header = new Uint8Array(bytes ?? new ArrayBuffer(0));
    const mime =
      header[0] === 255 && header[1] === 216 && header[2] === 255
        ? 'image/jpeg'
        : header[0] === 137 &&
            header[1] === 80 &&
            header[2] === 78 &&
            header[3] === 71
          ? 'image/png'
          : null;
    if (bytes && (!mime || bytes.byteLength > 5 * 1024 * 1024))
      throw new ConvexError('Choose a JPEG or PNG up to 5 MB.');
    if (input.flow === 'Video' || input.flow === 'Effect')
      await ensureVideoBalance(env.AI_GATEWAY_API_KEY);
    const referenceId =
      bytes && mime
        ? await ctx.storage.store(new Blob([bytes], { type: mime }))
        : undefined;
    try {
      return await ctx.runMutation(internal.jobs.enqueue, {
        owner: user.tokenIdentifier,
        input,
        referenceId,
      });
    } catch (error) {
      if (referenceId) await ctx.storage.delete(referenceId);
      throw error;
    }
  },
});
export const enqueue = internalMutation({
  args: { owner: v.string(), input, referenceId: v.optional(v.id('_storage')) },
  handler: async (ctx, { owner, input, referenceId }) => {
    const preset = presets.find((p) => p.title === input.preset);
    const model = models.find((m) => m.name === input.model);
    const d: Draft = { ...input, model, preset, uri: referenceId };
    if (
      !model?.gatewayId ||
      !compatible(d).includes(model) ||
      validation(d) ||
      input.prompt.length > 1500 ||
      (input.flow === 'Effect'
        ? !preset || input.mode !== 'Image'
        : input.preset !== undefined) ||
      input.source ||
      input.location ||
      input.reference ||
      (input.mode === 'Image') !== !!referenceId ||
      Object.entries(input.values).some(
        ([key, value]) =>
          !value ||
          !settings(d).some(
            (o) => o.field === key && o.choices.includes(value),
          ),
      )
    )
      throw new ConvexError('Check your model, prompt and reference.');
    const id = await ctx.db.insert('demos', {
      owner,
      input,
      referenceId,
      live: true,
      state: 'Queued',
    });
    await ctx.scheduler.runAfter(12 * 60 * 1000, internal.jobs.finish, {
      id,
      error: 'Generation timed out. Check the development worker.',
    });
    return id;
  },
});
const id = v.id('demos');
export const outbox = internalQuery({
  args: {},
  handler: async (ctx) =>
    (
      await ctx.db
        .query('demos')
        .withIndex('by_queue', (q) => q.eq('live', true).eq('state', 'Queued'))
        .take(50)
    )
      .map((row) => row._id)
      .join(','),
});
export const claim = internalMutation({
  args: { id },
  handler: async (ctx, { id }) => {
    const row = await ctx.db.get(id);
    if (!row?.live || row.state !== 'Queued') return null;
    await ctx.db.patch(id, { state: 'Processing' });
    return row;
  },
});
export const finish = internalMutation({
  args: {
    id,
    output: v.optional(v.id('_storage')),
    error: v.optional(v.string()),
  },
  handler: async (ctx, { id, output, error }) => {
    const job = await ctx.db.get(id);
    if (!job?.live || job.state === 'Complete' || job.state === 'Failed') {
      if (output && job?.output !== output) await ctx.storage.delete(output);
      return;
    }
    if (job.referenceId) await ctx.storage.delete(job.referenceId);
    await ctx.db.patch(id, {
      state: output ? 'Complete' : 'Failed',
      referenceId: undefined,
      error,
      output,
    });
  },
});
