import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4321';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  // Os baselines do hero vivem em reference/baseline e são congelados:
  // `none` impede que um `--update-snapshots` acidental os sobrescreva.
  snapshotPathTemplate: 'reference/baseline/{arg}{ext}',
  updateSnapshots: 'none',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4321',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
