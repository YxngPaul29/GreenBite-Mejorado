import { defineConfig, devices } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import baseConfig from './playwright.config.js';

const runId = process.env.GREENBITE_DEMO_RUN_ID ||= randomUUID();
const outputName = `DEMONSTRACION_QA-${runId}`;

export default defineConfig(baseConfig, {
  timeout: 600000,
  workers: 1,
  fullyParallel: false,
  outputDir: `test-results/${outputName}`,
  reporter: [['html', {
    title: 'DEMOSTRACION_QA',
    open: 'never',
    outputFolder: `playwright-report/${outputName}`,
  }]],
  projects: [{
    name: 'chromium',
    metadata: { demonstration: true },
    use: {
      ...devices['Desktop Chrome'],
      headless: false,
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
      launchOptions: {
        slowMo: 2000,
        args: ['--force-device-scale-factor=1', '--window-size=1920,1080', '--window-position=0,0'],
      },
      video: { mode: 'on', size: { width: 1920, height: 1080 } },
      screenshot: 'on',
      trace: 'on',
    },
  }],
});
