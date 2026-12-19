import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { expectMobileStatusAboveCanvas } from './layout';

async function moveTo(page: Page, targetX: number, direction: 'left' | 'right' = 'right'): Promise<void> {
  const key = direction === 'right' ? 'ArrowRight' : 'ArrowLeft';
  await page.keyboard.down(key);
  await page.waitForFunction(({ targetX, direction }) => {
    const x = Number(document.querySelector('[data-testid="player-position"]')?.getAttribute('data-x'));
    return direction === 'right' ? x >= targetX : x <= targetX;
  }, { targetX, direction }, { timeout: 20_000 });
  await page.keyboard.up(key);
  await page.waitForTimeout(120);
}

async function enterForest(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'New journey', exact: true }).click();
  await page.getByTestId('character-name').fill('Combat Tester');
  await page.getByTestId('confirm-character').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');
  await moveTo(page, 650);
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:eira');
  await page.getByTestId('interact-button').click();
  await page.getByTestId('dialogue-choice-what-making').click();
  await page.getByTestId('dialogue-continue').click();
  await page.getByTestId('dialogue-choice-accept').click();
  await page.getByTestId('dialogue-continue').click();
  await moveTo(page, 1840);
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'exit:to-whispering-forest');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest', { timeout: 20_000 });
}

async function startForestEncounter(page: Page): Promise<void> {
  await enterForest(page);
  await moveTo(page, 1100);
  await expect(page.getByTestId('enemy-moss-skitter')).toHaveCount(0);
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'mechanism:forest-signal');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('enemy-moss-skitter')).toBeVisible();
}

async function loadAutosave(page: Page): Promise<void> {
  await page.reload();
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
}

test('signal gating, guard, light/heavy attacks and one-time persistent rewards', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await startForestEncounter(page);
  const enemy = page.getByTestId('enemy-moss-skitter');
  await moveTo(page, 1400);
  await page.keyboard.down('Shift');
  await expect(enemy).toHaveAttribute('data-state', 'telegraph', { timeout: 8000 });
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '100');
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '95', { timeout: 4000 });

  await page.keyboard.press('k');
  await expect(enemy).toHaveAttribute('data-health', '23', { timeout: 3000 });
  await page.waitForTimeout(700);
  await page.keyboard.press('j');
  await expect(enemy).toHaveAttribute('data-health', '9', { timeout: 3000 });
  await page.waitForTimeout(420);
  await page.keyboard.press('j');
  await page.keyboard.up('Shift');
  await expect(page.getByTestId('adventure-notification')).toContainText('defeated', { timeout: 5000 });
  await expect(enemy).toHaveCount(0);
  await expect(page.getByTestId('hud-level')).toContainText('25 XP');

  await page.getByTestId('save-local').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  await loadAutosave(page);
  await expect(enemy).toHaveCount(0);
  await expect(page.getByTestId('hud-level')).toContainText('25 XP');
  await page.getByTestId('open-pause').click();
  await expect(page.getByTestId('menu-pause')).toContainText('5 marks');
  await expect(page.getByTestId('menu-pause').getByRole('listitem').filter({ hasText: 'Skitter fang' })).toContainText('×1');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();

  // Investigating the already-used signal cannot respawn the enemy or duplicate its reward.
  await moveTo(page, 1100, 'left');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'mechanism:forest-signal');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('game-session-message')).toContainText('quiet now');
  await expect(enemy).toHaveCount(0);
  await expect(page.getByTestId('hud-level')).toContainText('25 XP');
  await page.getByTestId('open-pause').click();
  await expect(page.getByTestId('menu-pause')).toContainText('5 marks');
  await expect(page.getByTestId('menu-pause').getByRole('listitem').filter({ hasText: 'Skitter fang' })).toContainText('×1');
  expect(errors).toEqual([]);
});

test('dodge avoids a telegraphed hit and pausing does not fast-forward the attack', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await startForestEncounter(page);
  const enemy = page.getByTestId('enemy-moss-skitter');
  await moveTo(page, 1400);
  await expect(enemy).toHaveAttribute('data-state', 'telegraph', { timeout: 8000 });
  await page.waitForFunction(() => {
    const element = document.querySelector('[data-testid="enemy-moss-skitter"]');
    const remaining = Number(element?.getAttribute('data-telegraph-remaining'));
    return element?.getAttribute('data-state') === 'telegraph' && remaining > 0 && remaining <= 180;
  }, undefined, { timeout: 8000 });
  await page.keyboard.press('l');
  await expect(page.getByTestId('adventure-notification')).toContainText('Dodged', { timeout: 3000 });
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '100');

  // Wait for the post-dodge recovery so a stale telegraph snapshot cannot satisfy this step.
  await expect(enemy).toHaveAttribute('data-state', 'recover', { timeout: 3000 });
  await page.waitForFunction(() => {
    const element = document.querySelector('[data-testid="enemy-moss-skitter"]');
    const remaining = Number(element?.getAttribute('data-telegraph-remaining'));
    return element?.getAttribute('data-state') === 'telegraph' && remaining >= 500;
  }, undefined, { timeout: 10_000 });
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-pause')).toBeVisible();
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '100');
  await page.waitForTimeout(900);
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '100');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('menu-pause')).toHaveCount(0);
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '100');
  await expect(enemy).toHaveAttribute('data-state', 'telegraph');
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '88', { timeout: 4000 });
  expect(errors).toEqual([]);
});

test.describe('mobile combat controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('touch guard, heavy attack and light attack defeat the creature', async ({ page }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await startForestEncounter(page);
    const enemy = page.getByTestId('enemy-moss-skitter');
    await expect(enemy).toBeVisible();
    await expectMobileStatusAboveCanvas(page);
    await moveTo(page, 1400);
    await expect(page.getByTestId('touch-dodge')).toBeVisible();
    await expect(enemy).toHaveAttribute('data-state', 'telegraph', { timeout: 8000 });
    await expectMobileStatusAboveCanvas(page);
    await page.screenshot({ path: 'test-results/mobile-combat-390x844.png', fullPage: true });

    const block = await page.getByTestId('touch-block').boundingBox();
    if (!block) throw new Error('Block control has no layout box.');
    const cdp = await page.context().newCDPSession(page);
    const point = { x: block.x + block.width / 2, y: block.y + block.height / 2 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '95', { timeout: 4000 });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cdp.detach();

    const tapControl = async (id: string): Promise<void> => {
      const box = await page.getByTestId(id).boundingBox();
      if (!box) throw new Error(`${id} has no layout box.`);
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    };
    await tapControl('touch-heavy');
    await expect(enemy).toHaveAttribute('data-health', '23', { timeout: 3000 });
    await page.waitForTimeout(700);
    await tapControl('touch-attack');
    await expect(enemy).toHaveAttribute('data-health', '9', { timeout: 3000 });
    await page.waitForTimeout(420);
    await tapControl('touch-attack');
    await expect(page.getByTestId('adventure-notification')).toContainText('defeated', { timeout: 5000 });
    await expect(enemy).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});

test('player health persists while enemy health is transient and knockout recovers at the entrance', async ({ page }) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await startForestEncounter(page);
  const enemy = page.getByTestId('enemy-moss-skitter');
  await moveTo(page, 1400);
  await expect(enemy).toHaveAttribute('data-state', 'telegraph', { timeout: 8000 });
  await page.keyboard.press('j');
  await expect(enemy).toHaveAttribute('data-health', '34');
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '88', { timeout: 4000 });
  await page.getByTestId('save-local').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  await loadAutosave(page);
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '88');
  await expect(enemy).toHaveAttribute('data-health', '48');

  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '100', { timeout: 35_000 });
  await page.waitForFunction(() => Number(document.querySelector('[data-testid="player-position"]')?.getAttribute('data-x')) < 300);
  await expect(page.getByTestId('game-session-message')).toContainText('overwhelmed');
  await expect(enemy).toHaveAttribute('data-health', '48');
  await expect(page.getByTestId('hud-level')).toContainText('0 XP');
  await page.getByTestId('open-pause').click();
  await expect(page.getByTestId('menu-pause')).toContainText('0 marks');
  await expect(page.getByTestId('menu-pause')).not.toContainText('Skitter fang');
  expect(errors).toEqual([]);
});
