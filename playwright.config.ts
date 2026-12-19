import { defineConfig } from '@playwright/test';
import Chromium, { inflate, setupLambdaEnvironment } from '@sparticuz/chromium';
import { fileURLToPath } from 'node:url';

// Use the real Canvas fallback for deterministic physics tests in software-only CI.
// WebGL is smoke-tested separately; Phaser.AUTO selects it when available in a browser.
Chromium.setGraphicsMode = false;
// The sandbox is not Amazon Linux, so explicitly unpack the npm-bundled runtime libraries.
const linuxLibraries = await inflate(fileURLToPath(new URL('./node_modules/@sparticuz/chromium/bin/al2023.tar.br', import.meta.url)));
setupLambdaEnvironment(`${linuxLibraries}/lib`);
const executablePath = await Chromium.executablePath();

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:5173',
    viewport: { width: 1280, height: 800 },
    launchOptions: {
      executablePath,
      args: Chromium.args,
      headless: true,
    },
  },
  webServer: {
    command: 'npm run dev -- --port 5173',
    url: 'http://127.0.0.1:5173',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
