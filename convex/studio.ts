import { ConvexError, v } from 'convex/values';
import { paginationOptsValidator } from 'convex/server';
import { internal } from './_generated/api';
import {
  internalMutation,
  mutation,
  query,
  type QueryCtx,
} from './_generated/server';
import { input, preferences } from './schema';
import { validation, type Draft } from '../shared/studio';

async function creator(ctx: QueryCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError('Please sign in.');
  const owner = identity.tokenIdentifier;
  const profile = await ctx.db
    .query('profiles')
    .withIndex('by_owner', (q) => q.eq('owner', owner))
    .unique();
  return { owner, profile, name: identity.name || 'Creator' };
}

export const profile = query({
  args: {},
  handler: async (ctx) => {
    const { profile } = await creator(ctx);
    return profile
      ? {
          name: profile.name,
          samples: profile.samples,
          preferences: profile.preferences,
        }
      : null;
  },
});
export const saveProfile = mutation({
  args: {
    samples: v.optional(v.boolean()),
    preferences: v.optional(preferences),
  },
  handler: async (ctx, { samples, preferences }) => {
    const { profile, owner, name } = await creator(ctx);
    if (profile)
      await ctx.db.patch(profile._id, {
        name,
        samples: samples ?? profile.samples,
        preferences: preferences ?? profile.preferences,
      });
    else
      await ctx.db.insert('profiles', {
        name,
        owner,
        samples: samples ?? true,
        preferences,
      });
  },
});
export const history = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) => {
    const { owner } = await creator(ctx);
    const result = await ctx.db
      .query('demos')
      .withIndex('by_owner', (q) => q.eq('owner', owner))
      .order('desc')
      .paginate(paginationOpts);
    return {
      ...result,
      page: await Promise.all(
        result.page.map(async ({ _id, state, input, live, output, error }) => ({
          live,
          error,
          url: output ? await ctx.storage.getUrl(output) : null,
          id: _id,
          state,
          input,
        })),
      ),
    };
  },
});

export const createDemo = mutation({
  args: { input },
  handler: async (ctx, { input }) => {
    const { owner } = await creator(ctx);
    const d: Draft = { ...input, model: undefined, preset: undefined };
    if (
      input.flow !== 'Swap' ||
      validation(d) ||
      input.prompt.length > 1500 ||
      input.model ||
      input.preset ||
      Object.keys(input.values).length
    )
      throw new ConvexError('Check the demo inputs and try again.');
    const id = await ctx.db.insert('demos', { owner, input, state: 'Queued' });
    await ctx.scheduler.runAfter(1100, internal.studio.advance, { id });
    return id;
  },
});

// Only server-scheduled demo transitions can change status. No media is generated.
export const advance = internalMutation({
  args: { id: v.id('demos') },
  handler: async (ctx, { id }) => {
    const row = await ctx.db.get(id);
    if (!row || row.live || row.state === 'Complete') return;
    if (row.state === 'Queued') {
      await ctx.db.patch(id, { state: 'Processing' });
      await ctx.scheduler.runAfter(3500, internal.studio.advance, { id });
    } else await ctx.db.patch(id, { state: 'Complete' });
  },
});
