'use node';
import {
  createGateway,
  generateImage,
  experimental_generateVideo as generateVideo,
} from 'ai';
import { v } from 'convex/values';
import { internalAction, env } from './_generated/server';
import { internal } from './_generated/api';
import { videoBalanceMessage } from './budget';
import { models, presets, duration } from '../shared/studio';

export const render = internalAction({
  args: { id: v.id('demos') },
  handler: async (ctx, { id }): Promise<void> => {
    const job = await ctx.runMutation(internal.jobs.claim, { id });
    if (!job) return;
    try {
      const { input, referenceId } = job;
      const model = models.find((m) => m.name === input.model);
      if (!model?.gatewayId || !env.AI_GATEWAY_API_KEY)
        throw new Error('configuration');
      const gateway = createGateway({ apiKey: env.AI_GATEWAY_API_KEY });
      const text = [
        presets.find((p) => p.title === input.preset)?.description,
        input.prompt.trim(),
      ]
        .filter(Boolean)
        .join(' ');
      const source = referenceId ? await ctx.storage.get(referenceId) : null;
      if (referenceId && !source) throw new Error('reference');
      const image = source
        ? new Uint8Array(await source.arrayBuffer())
        : undefined;
      const options = {
        maxRetries: 0,
        abortSignal: AbortSignal.timeout(480000),
        aspectRatio:
          !model.options.Aspect || (image && model.output === 'Video')
            ? undefined
            : ((input.values.Aspect ?? '9:16') as '9:16' | '1:1' | '16:9'),
      };
      const file =
        model.output === 'Image'
          ? (
              await generateImage({
                ...options,
                aspectRatio: model.options.Aspect
                  ? options.aspectRatio
                  : undefined,
                model: gateway.image(model.gatewayId),
                prompt: image ? { text, images: [image] } : text,
              })
            ).image
          : (
              await generateVideo({
                ...options,
                model: gateway.video(model.gatewayId),
                prompt: image ? { text, image } : text,
                poll: { timeoutMs: 465000 },
                duration: duration(model, input.values.Duration),
                resolution: model.resolution,
              })
            ).video;
      if (!file.mediaType.startsWith(`${model.output.toLowerCase()}/`))
        throw new Error('Unexpected media');
      const output = await ctx.storage.store(
        new Blob([new Uint8Array(file.uint8Array)], { type: file.mediaType }),
      );
      await ctx.runMutation(internal.jobs.finish, { id, output });
    } catch (error) {
      const status =
        error instanceof Error && 'statusCode' in error
          ? error.statusCode
          : undefined;
      console.error(
        'Generation failed',
        id,
        error instanceof Error ? error.name : 'Unknown',
        status,
      );
      const message =
        status === 402
          ? job.input.flow === 'Image'
            ? 'AI Gateway declined this image for billing reasons. Check the team balance.'
            : videoBalanceMessage
          : status === 429
            ? 'Gateway is busy. Try again later.'
            : 'Generation failed. Check your inputs and Gateway access. No automatic retry.';
      await ctx.runMutation(internal.jobs.finish, {
        id,
        error: message,
      });
      // Report failure to Inngest after committing the terminal state in Convex.
      throw new Error(message);
    }
  },
});
