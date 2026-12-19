import { expect, test } from '@playwright/test';

test('Phaser AUTO boots through WebGL when the browser provides it', async ({ page }, testInfo) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'New prototype journey' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await expect(page.getByTestId('game-canvas')).toHaveAttribute('data-engine-version', '4.3.0');
  await expect(page.getByTestId('game-canvas')).toHaveAttribute('data-renderer', 'webgl');

  const frames = await page.evaluate(() => new Promise<number>((resolve) => {
    let count = 0;
    const start = performance.now();
    const frame = (): void => {
      count += 1;
      if (performance.now() - start >= 2000) resolve(count);
      else requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }));
  await testInfo.attach('software-webgl-frame-count', { body: `${frames} frames in approximately 2 seconds; no hardware-FPS claim is made.` });
  await page.screenshot({ path: 'test-results/webgl-smoke.png' });
  expect(pageErrors).toEqual([]);
});
