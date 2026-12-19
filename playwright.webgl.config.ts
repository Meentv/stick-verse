import { defineConfig } from '@playwright/test';
import Chromium, { inflate, setupLambdaEnvironment } from '@sparticuz/chromium';
import { fileURLToPath } from 'node:url';

Chromium.setGraphicsMode = true;
const linuxLibraries = await inflate(fileURLToPath(new URL('./node_modules/@sparticuz/chromium/bin/al2023.tar.br', import.meta.url)));
setupLambdaEnvironment(`${linuxLibraries}/lib`);
const executablePath = await Chromium.executablePath();

export default defineConfig({
  testDir: './tests/e2e-webgl',
  workers: 1,
  timeout: 45_000,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:5174',
    viewport: { width: 1000, height: 700 },
    launchOptions: { executablePath, args: Chromium.args, headless: true },
  },
  webServer: {
    command: 'npm run dev -- --port 5174',
    url: 'http://127.0.0.1:5174',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
