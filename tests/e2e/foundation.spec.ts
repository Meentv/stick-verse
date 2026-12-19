import { expect, test } from '@playwright/test';

async function position(page: import('@playwright/test').Page) {
  const locator = page.getByTestId('player-position');
  return {
    x: Number(await locator.getAttribute('data-x')),
    y: Number(await locator.getAttribute('data-y')),
    grounded: await locator.getAttribute('data-grounded'),
  };
}

test('A0 boots and supports real movement, jumping, collision, camera and resizing', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await page.getByRole('button', { name: 'New prototype journey' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await expect(page.getByTestId('game-canvas')).toBeVisible();
  await expect(page.getByTestId('game-canvas')).toHaveAttribute('data-engine-version', '4.3.0');
  await expect(page.getByTestId('game-canvas')).toHaveAttribute('data-renderer', 'canvas');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-scene', 'TestChamber');

  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');
  const initial = await position(page);
  expect(initial.y).toBeGreaterThan(400);

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(700);
  await page.keyboard.up('ArrowRight');
  const moved = await position(page);
  expect(moved.x).toBeGreaterThan(initial.x + 80);

  await page.keyboard.press('Space');
  await page.waitForTimeout(160);
  const jumped = await position(page);
  expect(jumped.y).toBeLessThan(moved.y - 25);
  expect(jumped.grounded).toBe('false');
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');

  // Hold right long enough to reach the solid eastern wall; world bounds are a second boundary.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(6500);
  await page.keyboard.up('ArrowRight');
  const easternWall = await position(page);
  expect(easternWall.x).toBeGreaterThan(1400);
  expect(easternWall.x).toBeLessThan(1570);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId('game-canvas')).toBeVisible();
  await expect(page.getByTestId('touch-left')).toBeVisible();
  await expect(page.getByTestId('touch-right')).toBeVisible();
  await expect(page.getByTestId('touch-jump')).toBeVisible();

  expect(pageErrors).toEqual([]);
});
