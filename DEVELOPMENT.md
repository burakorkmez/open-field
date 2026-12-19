# Open Field development

Run `npm start -- --localhost` from this directory for the local iOS simulator. Run `npx convex dev` separately to sync edits to the development backend. The mobile client connects directly to Convex when the CLI is stopped.

## Environment

The configured checkout uses a git-ignored `.env.local`. On another checkout, copy `.env.example` to `.env.local`, fill in the Clerk development publishable key and select the existing Convex dev deployment with the Convex CLI. Restart Metro after changing Expo environment variables. Keep Clerk secret keys and Convex deploy keys out of the app.

Clerk uses browser-based Google and Apple connections with the Native API enabled. The Clerk JWT template named `convex` uses Clerk's signing key and includes `{"aud":"convex","name":"{{user.first_name}}"}`. The matching development issuer is stored on Convex as `CLERK_JWT_ISSUER_DOMAIN`.

The registered callback URLs are `openfield://sso-callback` for native builds and `exp://127.0.0.1:8081/--/sso-callback` for the local Expo Go session. If testing on a different host or port, check the exact redirect URL returned by Expo AuthSession and register that development URL in Clerk if necessary.

## Smoke test

1. Open the app and a Library link while signed out. Both must show sign-in. Cancel a provider prompt and verify that sign-in remains visible.
2. Complete Google or Apple sign-in. On first use, choose Videos and Camera moves. Confirm the video card and camera previews come first. Edit either choice in Profile.
3. For a no-spend check, run Character Swap with sample inputs and verify its demo label. In Image, select a model, enter a prompt and cancel the confirmation. No generation should be queued.
4. Disable sample content, restart Expo Go, and verify the session, settings, and history persist without repeating onboarding.
5. Log out and try a different account. Verify that the first account's prompt is absent.

## AI generation in development

Keep `AI_GATEWAY_API_KEY` in the Convex dev environment only. Never put it into an Expo variable. Use a restricted key and review the team's [free model catalogue](https://vercel.com/ai-gateway/models?freeTier=true) before changing the allowlist in `shared/studio.ts`. Prices are estimates in thousandths of a dollar per image or second. Recheck them when changing the models.

Start these in separate terminals in this directory. Use Node 24+ and the signed-in Convex CLI with a dev deployment selected in .env.local. The Inngest CLI is separate from the SDK. Use an existing CLI on PATH or the cached v1.34.0 binary on this Mac.

```sh
PATH="$HOME/.npm/_npx/84e0b49cabd4122d/node_modules/.bin:$PATH" npm run inngest
npm run worker
npm start -- --localhost
```

The [Inngest Dev Server](http://127.0.0.1:8288) and local worker must stay running. Use a trusted network for local development. The CLI also opens auxiliary Connect ports. No hosted worker is configured. The worker watches the internal Convex outbox and forwards job IDs to Inngest. The function calls a Convex Node action through the authenticated local CLI. The action claims each job once and uses Vercel AI SDK. Queued or processing jobs time out after twelve minutes. Provider calls have no automatic retry.

Only confirm Generate when ready to use the shared Gateway balance. Start with Recraft for a low-cost text-only image. Open the result in Library and choose Animate image to try a short Kling clip. Effects use prompt templates with a first frame. Character Swap is still simulated. AI Gateway requires at least $10 in team balance for video, including effects. The server checks the balance before accepting video requests. Signed-in users share the Gateway balance without per-account or monthly app quotas. Actual spend may differ from the estimate.

Convex saves prompts, settings and output files. Reference uploads are JPEG or PNG up to 5 MB and are removed at job completion or timeout. Select them again to retry. Only the creator can query their history. Treat original media links as bearer links since anyone with a link can read the file. Account deletion remains disabled.

Run `node scripts/check-generation.mjs` to exercise the actual SDK with an in-memory network stub and test repeated submissions and provider balance checks without using credentials or credits. Run `node_modules/.bin/tsc --noEmit` for type checks.

## Sentry for Expo

Set `EXPO_PUBLIC_SENTRY_DSN` in ignored `.env.local` and restart Metro. Without a DSN the app skips initialization. The mobile project is `codesistency-gs/open-field`. Development traces are sampled at 100% and release traces at 10%. Console log forwarding and default PII are off. Explicit submission logs contain only the flow. Session Replay records 100% of native development sessions and samples 10% of release sessions. The error replay rate is 100% for sessions outside the full-session sample. Text, images and vectors are unmasked. Visible prompts, account information and private media may be sent to Sentry. Network body capture is disabled. Review recording disclosures, consent and access before distributing builds.

To verify tracing, open Gallery and look for `gallery` in Sentry Explore → Traces. Submit a Character Swap demo to check `Studio submission` and its `Save demo` span without calling a model. Live submissions time `Prepare reference` when applicable and `Submit generation job` until Convex responds. Background Inngest execution and model runtime are outside this mobile trace. The only custom submission attribute is `studio.flow`.

Use a native iOS or Android build to verify replay. Expo Go supports JavaScript events but lacks the native replay module. With the DSN set, navigate in the app for at least 30 seconds, background it and check the Replays page for the open-field project. Use test content only.

Before shipping, configure the public DSN for the target EAS environment and provide a scoped `SENTRY_AUTH_TOKEN` as a private build secret for source maps, dSYMs and Android debug artifacts. Never prefix that token with EXPO_PUBLIC or commit it. Metro assigns bundle debug IDs and the Expo config plugin configures build uploads. Check a release-build event for symbolication before rollout. Review the iOS privacy manifest together with the app's other data disclosures.
