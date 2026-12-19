// Run in a separate process with Node 24+. Resolve the extensionless TS imports
// that the Convex bundler normally handles. All Gateway traffic stays in memory.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
registerHooks({
  resolve(specifier, ctx, next) {
    if (
      specifier.startsWith('.') &&
      !specifier.endsWith('.ts') &&
      !specifier.endsWith('.js') &&
      ctx.parentURL?.includes('/convex/') &&
      !ctx.parentURL.includes('node_modules')
    ) {
      return next(
        specifier + (specifier.includes('_generated') ? '.js' : '.ts'),
        ctx,
      );
    }
    return next(specifier, ctx);
  },
});
process.env.AI_GATEWAY_API_KEY = 'offline-test';
const calls = [];
globalThis.fetch = async (url, init) => {
  const path = new URL(url).pathname;
  calls.push({ path, body: JSON.parse(init.body) });
  if (path.endsWith('/image-model'))
    return Response.json({
      images: ['iVBORw0KGgo='],
      mediaTypes: ['image/png'],
    });
  if (path.endsWith('/video-model/start'))
    return Response.json({ operation: { id: 'test' } });
  if (path.endsWith('/video-model/status'))
    return Response.json({
      status: 'completed',
      videos: [{ type: 'base64', data: 'AAAA', mediaType: 'video/mp4' }],
    });
  throw Error('Unexpected request');
};
const { render } = await import('../convex/generate.ts');
const { draft, models, presets, mills, compatible, categories, photoNames } =
  await import('../shared/studio.ts');
const { enqueue } = await import('../convex/jobs.ts');
const queued = [];
const db = {
  insert(table, row) {
    assert.equal(table, 'demos');
    queued.push(row);
    return 'job';
  },
};
for (const model of models.filter((m) => m.gatewayId)) {
  for (const mode of model.inputs) {
    const input = {
      flow: model.output,
      model: model.name,
      mode,
      prompt: 'test',
      values: {},
    };
    let result, stored;
    const before = calls.length;
    const referenceId = mode === 'Image' ? 'ref' : undefined;
    await render._handler(
      {
        runMutation: (_, args) => {
          if (!args.output && !args.error) return { input, referenceId };
          result = args;
        },
        storage: {
          get: () =>
            new Blob([Uint8Array.of(255, 216, 255)], { type: 'image/jpeg' }),
          store: (blob) => {
            stored = blob;
            return 'saved';
          },
        },
      },
      { id: 'job' },
    );
    assert.equal(result.output, 'saved', JSON.stringify(result));
    assert.ok(stored.type.startsWith(model.output.toLowerCase()));
    const payload = calls[before].body;
    if (model.output === 'Video') {
      assert.equal(payload.duration, parseInt(model.options.Duration[0], 10));
      assert.equal(payload.resolution, model.resolution);
      assert.equal(
        mills({ ...draft('Video'), model }),
        payload.duration * model.credits,
      );
    }
    assert.equal(!!(payload.image || payload.files?.length), !!referenceId);
    console.log('OK', model.name, mode);
  }
}
for (const flow of ['Image', 'Video', 'Effect']) {
  const d = draft(flow, flow === 'Effect' ? presets[0] : undefined);
  const input = {
    flow,
    mode: flow === 'Effect' ? 'Image' : 'Text',
    prompt: 'test',
    model: d.model.name,
    preset: d.preset?.title,
    values: {},
  };
  const args = {
    owner: 'dev',
    input,
    referenceId: flow === 'Effect' ? 'ref' : undefined,
  };
  for (let i = 0; i < 20; i++)
    await enqueue._handler({ db, scheduler: { runAfter() {} } }, args);
}
assert.equal(queued.length, 60);
assert.ok(queued.every((row) => row.state === 'Queued' && row.owner === 'dev'));
assert.equal(new Set(presets.map((p) => p.title)).size, presets.length);
assert.equal(new Set(models.map((m) => m.name)).size, models.length);
for (const category of categories)
  assert.ok(presets.filter((p) => p.category === category).length >= 3);
for (const preset of presets) {
  const d = draft('Effect', preset, preset.photo);
  assert.equal(mills(d), 282);
  assert.ok(photoNames.includes(preset.photo));
  assert.deepEqual(
    compatible(d),
    models.filter(
      (m) => m.gatewayId && m.output === 'Video' && m.inputs.includes('Image'),
    ),
  );
}
console.log(
  'OK',
  presets.length,
  'presets and',
  models.filter((m) => m.gatewayId).length,
  'models',
);
const { submit, finish } = await import('../convex/jobs.ts');
const { ensureVideoBalance } = await import('../convex/budget.ts');
const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async () => Response.json({ balance: 5 });
  for (const flow of ['Effect', 'Video']) {
    await assert.rejects(
      submit._handler(
        {
          auth: { getUserIdentity: () => ({ tokenIdentifier: 'user' }) },
          runMutation: () => assert.fail('queued despite low balance'),
        },
        { input: { flow } },
      ),
      /\$10 team balance/,
    );
  }
  globalThis.fetch = async () => Response.json({ balance: '10.00' });
  await ensureVideoBalance('test');
  globalThis.fetch = async () => Response.json({}, { status: 503 });
  await assert.rejects(ensureVideoBalance('test'), /No job was queued/);
  globalThis.fetch = async () =>
    Response.json(
      { error: { message: 'insufficient funds', type: 'insufficient_funds' } },
      { status: 402 },
    );
  const job = {
    live: true,
    state: 'Processing',
    input: {
      model: 'Kling 4.0 Flash',
      flow: 'Video',
      prompt: 'test',
      values: { Duration: '5s' },
    },
  };
  const ctx = {
    db: {
      ...db,
      get: () => job,
      patch: (_id, data) => Object.assign(job, data),
    },
  };
  await assert.rejects(
    render._handler(
      {
        runMutation: (_, args) =>
          args.error ? finish._handler(ctx, args) : job,
      },
      { id: 'job' },
    ),
    /\$10 team balance/,
  );
  assert.equal(job.state, 'Failed');
  await finish._handler(ctx, { id: 'job', error: 'duplicate' });
  assert.match(job.error, /\$10 team balance/);
  console.log('OK repeated submissions, balance checks and 402 propagation');
} finally {
  globalThis.fetch = originalFetch;
}
