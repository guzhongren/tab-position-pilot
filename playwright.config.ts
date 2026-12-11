import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: { trace: 'on-first-retry' },
  projects: [{ name: 'chromium-extension', use: { channel: 'chromium' } }],
});
