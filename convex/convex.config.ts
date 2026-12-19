import { defineApp } from 'convex/server';
import { v } from 'convex/values';
export default defineApp({
  env: {
    AI_GATEWAY_API_KEY: v.optional(v.string()),
    CLERK_JWT_ISSUER_DOMAIN: v.string(),
  },
});
