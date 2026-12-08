import { defineConfig, devices } from '@playwright/test';
import { randomUUID } from 'node:crypto';

const runId = process.env.GREENBITE_QA_RUN_ID ||= randomUUID();

export default defineConfig({
  testDir: './tests',
  testMatch: /CP-\d{2}\.spec\.js/,
  globalSetup: './tests/qa-setup.js',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 120000,
  outputDir: `test-results/${runId}`,
  reporter: [['html', { open: 'never', outputFolder: `playwright-report/${runId}` }]],
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    actionTimeout: 15000,
    serviceWorkers: 'block',
    trace: 'on',
    screenshot: 'on',
    video: 'on',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --host localhost --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: false,
    timeout: 120000,
  },
});
