import { expect, test } from '@playwright/test';
import { expectMobileStatusAboveCanvas } from './layout';

async function createTraveller(page: import('@playwright/test').Page, name = 'Visual'): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'New journey', exact: true }).click();
  await page.getByTestId('character-name').fill(name);
  await page.getByTestId('confirm-character').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood');
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');
}

async function moveToEira(page: import('@playwright/test').Page): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction(() => document.querySelector('[data-testid="interact-button"]')?.getAttribute('data-interaction-id') === 'npc:eira', undefined, { timeout: 20_000 });
  await page.keyboard.up('ArrowRight');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:eira');
}

test('Havenwood far and Eira portrait assets load and preserve interaction and mobile layout', async ({ page }) => {
  const errors: string[] = [];
  const assetStatuses: { havenwood: number[]; eira: number[] } = { havenwood: [], eira: [] };
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.url().includes('/assets/environments/verdant-reach/havenwood-far-runtime_v01.webp')) assetStatuses.havenwood.push(response.status());
    if (response.url().includes('/assets/characters/npc/eira-portrait-runtime_v01.webp')) assetStatuses.eira.push(response.status());
  });
  await createTraveller(page);
  await page.waitForFunction(() => performance.getEntriesByType('resource').some((entry) => entry.name.includes('havenwood-far-runtime_v01.webp')));
  expect(assetStatuses.havenwood).toContain(200);
  await page.screenshot({ path: 'test-results/visual-havenwood-desktop.png' });

  const before = Number(await page.getByTestId('player-position').getAttribute('data-x'));
  await moveToEira(page);
  const after = Number(await page.getByTestId('player-position').getAttribute('data-x'));
  expect(after).toBeGreaterThan(before + 80);
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('Eira');
  const portrait = page.locator('.dialogue-portrait img[data-asset-key="dialogue-portrait-eira-v01"]');
  await expect(portrait).toBeVisible();
  await page.waitForFunction(() => {
    const image = document.querySelector('.dialogue-portrait img');
    return image instanceof HTMLImageElement && image.complete && image.naturalWidth === 232 && image.naturalHeight === 284;
  });
  expect(assetStatuses.eira).toContain(200);
  await page.screenshot({ path: 'test-results/visual-eira-dialogue.png' });
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('dialogue-panel')).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId('touch-left')).toBeVisible();
  await expect(page.getByTestId('touch-right')).toBeVisible();
  const layout = await page.evaluate(() => ({
    viewport: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    canvas: (() => { const rect = document.querySelector('canvas')?.getBoundingClientRect(); return rect ? { width: rect.width, height: rect.height } : null; })(),
  }));
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewport);
  expect(layout.canvas?.width).toBeGreaterThan(0);
  expect(layout.canvas?.height).toBeGreaterThan(0);
  await expectMobileStatusAboveCanvas(page);
  await page.screenshot({ path: 'test-results/visual-havenwood-mobile.png', fullPage: true });
  expect(errors).toEqual([]);
});

test('Havenwood keeps playable fallbacks when the far and Eira portrait assets are unavailable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/assets/environments/verdant-reach/havenwood-far-runtime_v01.webp', (route) => route.abort());
  await page.route('**/assets/characters/npc/eira-portrait-runtime_v01.webp', (route) => route.abort());
  await createTraveller(page, 'Fallback');
  await expect(page.getByTestId('game-canvas')).toBeVisible();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');
  await moveToEira(page);
  await page.screenshot({ path: 'test-results/visual-havenwood-fallback.png' });
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('Eira');
  await expect(page.locator('.dialogue-portrait')).toHaveText('E');
  await expect(page.locator('.dialogue-portrait img')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('lazy runtime import failures are visible instead of leaving a silent canvas', async ({ page }) => {
  await page.route('**/src/game/core/GameRuntime.ts*', (route) => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'New prototype journey' }).click();
  await expect(page.getByRole('alert')).toContainText('Could not load the game runtime.', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'error');
});
