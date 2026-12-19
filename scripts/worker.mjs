// Local development only. Use the signed-in Convex CLI to reach internal functions.
// No prompts, file URLs or credentials are sent as Inngest event data.
import { createServer } from 'node:http';
import { spawn, execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createInterface } from 'node:readline';
import { Inngest } from 'inngest';
import { serve } from 'inngest/node';

if (
  !process.env.CONVEX_DEPLOYMENT?.startsWith('dev:') ||
  process.env.CONVEX_DEPLOY_KEY
)
  throw Error('Select a Convex development deployment without a deploy key.');
const cli = 'node_modules/.bin/convex';
const client = new Inngest({
  id: 'open-field',
  isDev: true,
  baseUrl: 'http://127.0.0.1:8288',
});
const eventName = 'studio/render.requested';
const render = client.createFunction(
  {
    id: 'generate-media',
    triggers: [{ event: eventName }],
    retries: 0,
    concurrency: 2,
  },
  async ({ event, step }) => {
    const id = event.data.id;
    if (typeof id !== 'string' || !/^[a-z0-9]{20,64}$/.test(id))
      throw Error('Invalid job');
    return step.run('generate', async () => {
      await promisify(execFile)(cli, [
        'run',
        'generate:render',
        JSON.stringify({ id }),
      ]);
      return { id };
    });
  },
);
createServer(serve({ client, functions: [render] })).listen(3267, '127.0.0.1');
let pending = [];
let busy = false;
async function publish() {
  if (!pending.length || busy) return;
  busy = true;
  try {
    await client.send(
      pending.map((id) => ({ id, name: eventName, data: { id } })),
    );
  } catch {
    console.warn('Waiting for Inngest Dev Server');
  } finally {
    busy = false;
  }
}
// Reconcile after connectivity loss or a Dev Server restart. Event IDs dedupe
// deliveries. Convex atomically claims each queued job before provider access.
setInterval(publish, 15000);
function watch() {
  const child = spawn(cli, ['run', 'jobs:outbox', '--watch'], {
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  createInterface({ input: child.stdout }).on('line', (line) => {
    if (!/^"[a-z0-9,]*"$/.test(line.trim())) return;
    pending = JSON.parse(line).split(',').filter(Boolean);
    console.log('Queued jobs:', pending.length);
    void publish();
  });
  child.on('close', () => setTimeout(watch, 5000));
}
watch();
