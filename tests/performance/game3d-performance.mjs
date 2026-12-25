import { chromium } from '@playwright/test';
import Chromium, { inflate, setupLambdaEnvironment } from '@sparticuz/chromium';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer, preview } from 'vite';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outputPath = resolve(root, process.env.GAME3D_PERFORMANCE_OUTPUT ?? '.cache/stickverse/performance-latest.json');
const frameDirectory = resolve(root, process.env.GAME3D_PERFORMANCE_FRAMES ?? '.cache/stickverse/frames');
const readyTimeout = Number(process.env.GAME3D_READY_TIMEOUT ?? 90_000);
const packageJson = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));

Chromium.setGraphicsMode = true;
const linuxLibraries = await inflate(fileURLToPath(new URL('../../node_modules/@sparticuz/chromium/bin/al2023.tar.br', import.meta.url)));
setupLambdaEnvironment(`${linuxLibraries}/lib`);
const executablePath = await Chromium.executablePath();

const requestedMode = process.env.GAME3D_PERFORMANCE_MODE ?? 'development';
if (!['development', 'production-preview'].includes(requestedMode)) throw new Error('GAME3D_PERFORMANCE_MODE must be development or production-preview.');
const mode = requestedMode;
const server = mode === 'production-preview'
  ? await preview({
      root,
      logLevel: 'error',
      preview: { host: '127.0.0.1', port: 5175, strictPort: false },
    })
  : await createServer({
      root,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 5175, strictPort: false },
    });
if (mode === 'development') await server.listen();
const address = server.httpServer?.address();
if (!address || typeof address === 'string') throw new Error('Vite did not expose a TCP port.');
const baseURL = `http://127.0.0.1:${address.port}`;
const browser = await chromium.launch({ executablePath, args: Chromium.args, headless: true });

async function frameSample(page, milliseconds = 5000) {
  const result = await page.evaluate((duration) => new Promise((resolveSample) => {
    const intervals = [];
    const started = performance.now();
    let previous = started;
    const frame = (now) => {
      intervals.push(now - previous);
      previous = now;
      if (now - started >= duration) {
        resolveSample({ intervals, seconds: (now - started) / 1000 });
      } else {
        requestAnimationFrame(frame);
      }
    };
    requestAnimationFrame(frame);
  }), milliseconds);
  const sorted = [...result.intervals].sort((a, b) => a - b);
  const frames = result.intervals.length;
  return {
    frames,
    seconds: result.seconds,
    fps: frames / result.seconds,
    meanMs: result.intervals.reduce((sum, value) => sum + value, 0) / frames,
    p95Ms: sorted[Math.floor((sorted.length - 1) * 0.95)],
    maxMs: sorted[sorted.length - 1],
    over50Ms: result.intervals.filter((value) => value > 50).length,
  };
}

async function runtimeDiagnostics(page) {
  return page.getByTestId('game3d-state').evaluate((element) => ({
    renderer: element.getAttribute('data-renderer') ?? '',
    quality: element.getAttribute('data-quality') ?? '',
    meshCount: Number(element.getAttribute('data-mesh-count')),
    activeMeshCount: Number(element.getAttribute('data-active-mesh-count')),
    drawCalls: Number(element.getAttribute('data-draw-calls')),
    renderScale: Number(element.getAttribute('data-render-scale')),
    renderWidth: Number(element.getAttribute('data-render-width')),
    renderHeight: Number(element.getAttribute('data-render-height')),
    strip: element.textContent ?? '',
  }));
}

async function runSample(name, viewport, touch) {
  const context = await browser.newContext({
    viewport,
    isMobile: touch,
    hasTouch: touch,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (error) => {
    pageErrors.push(error.message);
    console.error(`[${name}] pageerror: ${error.message}`);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') console.error(`[${name}] console: ${message.text()}`);
  });
  await page.goto(`${baseURL}/`, { waitUntil: 'networkidle' });
  if (touch) await page.getByTestId('game3d-new').tap();
  else await page.getByTestId('game3d-new').click();
  await page.getByTestId('character-name').fill('Performance Traveller');
  if (touch) await page.getByTestId('confirm-character').tap();
  else await page.getByTestId('confirm-character').click();
  try {
    await page.waitForSelector('[data-testid="game3d-state"][data-phase="ready"]', { timeout: readyTimeout });
  } catch (error) {
    console.error(`[${name}] runtime did not become ready:`, await page.locator('body').innerText());
    throw error;
  }
  // Discard shader compilation/JIT startup before recording either timed sample.
  const warmup = await frameSample(page, 5000);
  await page.waitForTimeout(500);

  const idle = await frameSample(page);
  await mkdir(frameDirectory, { recursive: true });
  const idleScreenshotPath = resolve(frameDirectory, `latest-${name}-idle.png`);
  await page.screenshot({ path: idleScreenshotPath });
  const cdp = touch ? await context.newCDPSession(page) : null;
  if (touch) {
    const box = await page.getByTestId('touch3d-forward').boundingBox();
    if (!box) throw new Error('Touch forward control has no layout box.');
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2, id: 1 }],
    });
  } else {
    await page.keyboard.down('w');
  }
  let moving;
  try {
    moving = await frameSample(page);
  } finally {
    if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    else await page.keyboard.up('w');
  }
  await page.waitForTimeout(250);
  const movingScreenshotPath = resolve(frameDirectory, `latest-${name}-moving.png`);
  await page.screenshot({ path: movingScreenshotPath });
  const diagnostics = await runtimeDiagnostics(page);
  await context.close();
  return {
    name,
    viewport,
    touch,
    warmup,
    idle,
    moving,
    ...diagnostics,
    screenshotPaths: {
      idle: idleScreenshotPath.slice(root.length + 1),
      moving: movingScreenshotPath.slice(root.length + 1),
    },
    pageErrors,
  };
}

let report;
try {
  const samples = [
    await runSample('desktop', { width: 1280, height: 800 }, false),
    await runSample('mobile', { width: 390, height: 844 }, true),
  ];
  report = {
    schemaVersion: 1,
    capturedAt: new Date().toISOString(),
    packageVersion: packageJson.version,
    mode: mode === 'production-preview' ? 'Vite production preview (built assets)' : 'Vite development',
    browser: `Chromium ${browser.version()} / WebGL 2`,
    warning: `Sandbox ${mode} sample only; not hardware-accelerated, physical-device, or long-session performance evidence.`,
    renderBudget: { targetPixels: 130_000, minimumScale: 1.5 },
    samples,
  };
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(report, null, 2)}\n`);
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  await server.close();
}
