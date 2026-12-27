import cloudflare from '@cloudflare/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: cloudflare.ignorePatterns,
  rules: {
    // React event handlers may be async; each one reports its own errors.
    'typescript/no-misused-promises': 'off',
    // Needs a TypeScript annotation, and this project is plain JavaScript.
    'typescript/use-unknown-in-catch-callback-variable': 'off',
  },
});
