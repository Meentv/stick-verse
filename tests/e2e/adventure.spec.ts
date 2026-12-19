import { expect, test } from '@playwright/test';

async function moveTo(page: import('@playwright/test').Page, targetX: number, direction: 'left' | 'right'): Promise<void> {
  const key = direction === 'right' ? 'ArrowRight' : 'ArrowLeft';
  await page.keyboard.down(key);
  await page.waitForFunction(({ targetX, direction }) => {
    const value = Number(document.querySelector('[data-testid="player-position"]')?.getAttribute('data-x'));
    return direction === 'right' ? value >= targetX : value <= targetX;
  }, { targetX, direction }, { timeout: 20_000 });
  await page.keyboard.up(key);
  await page.waitForTimeout(120);
}

async function acceptEiraQuest(page: import('@playwright/test').Page): Promise<void> {
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('dialogue-panel')).toBeVisible();
  await page.getByTestId('dialogue-choice-what-making').click();
  await page.getByTestId('dialogue-continue').click();
  await page.getByTestId('dialogue-choice-accept').click();
  await page.getByTestId('dialogue-continue').click();
  await expect(page.getByTestId('dialogue-panel')).toHaveCount(0);
}

async function createTraveller(page: import('@playwright/test').Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'New journey', exact: true }).click();
  await page.getByTestId('character-name').fill('Ari');
  await page.getByTestId('confirm-character').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-scene', 'Adventure');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood');
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');
}

test('creator starts a real Havenwood session and Eira starts persistent quests', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await createTraveller(page);
  await expect(page.getByText('Ari · The Awakening', { exact: true })).toBeVisible();
  await page.screenshot({ path: 'test-results/adventure-havenwood.png' });

  // Eira's morning schedule places her at x=620; walk into interaction range.
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1900);
  await page.keyboard.up('ArrowRight');
  await expect(page.getByTestId('interact-button')).toBeVisible({ timeout: 5000 });
  await expect(page.getByTestId('interact-button')).toContainText('Talk to Eira');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:eira');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('dialogue-panel')).toBeVisible();
  await page.getByTestId('dialogue-choice-what-making').click();
  await page.getByTestId('dialogue-continue').click();
  await page.getByTestId('dialogue-choice-accept').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('Old Watchtower road');
  await page.getByTestId('dialogue-continue').click();
  await expect(page.getByTestId('dialogue-panel')).toHaveCount(0);

  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-awakening')).toHaveAttribute('data-status', 'active');
  await expect(page.getByTestId('quest-lost-field-notes')).toHaveAttribute('data-status', 'active');
  await expect(page.getByTestId('menu-journal')).toContainText('The unfamiliar path');
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await page.getByTestId('save-local').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  await page.getByRole('button', { name: 'Exit to menu' }).click();
  await expect(page.getByTestId('save-autosave')).toBeVisible();
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-scene', 'Adventure');
  await expect(page.getByRole('button', { name: 'Journal', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-awakening')).toHaveAttribute('data-status', 'active');
  expect(errors).toEqual([]);
});

test('exploration catches up quest objectives and waystone travel preserves the session', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await createTraveller(page);

  // Collect before starting the quest; starting it must recognise the existing item.
  await moveTo(page, 520, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'item:havenwood-note');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('adventure-notification')).toContainText('Rain-warped field note');
  await moveTo(page, 650, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:eira');
  await acceptEiraQuest(page);
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-lost-field-notes')).toContainText('1/3');
  await page.getByRole('button', { name: 'Back to journey' }).click();

  // The accepted quest unlocks the real eastern exit.
  await moveTo(page, 1840, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'exit:to-whispering-forest');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');

  await moveTo(page, 530, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'item:forest-herb-1');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('adventure-notification')).toContainText('Silverleaf');

  // Activate the forest waystone, then walk back to Havenwood.
  await moveTo(page, 230, 'left');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'travel:forest-waystone');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('menu-travel')).toBeVisible();
  await expect(page.getByTestId('travel-havenwood')).toBeDisabled();
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await moveTo(page, 70, 'left');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'exit:to-havenwood');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');

  // Activate Havenwood and use the unlocked network in the opposite direction.
  await moveTo(page, 790, 'left');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'travel:havenwood-square');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('travel-whispering-forest')).toBeEnabled();
  await page.getByTestId('travel-whispering-forest').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');
  await page.getByTestId('save-local').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  expect(errors).toEqual([]);
});

test('watchtower gears and mechanism change real quest and journal state', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await createTraveller(page);
  await moveTo(page, 650, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:eira');
  await acceptEiraQuest(page);
  await moveTo(page, 1840, 'right');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest', { timeout: 20_000 });
  await moveTo(page, 2140, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'exit:to-watchtower');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'old-watchtower', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');

  await moveTo(page, 500, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'item:watchtower-scrap-1');
  await page.getByTestId('interact-button').click();
  await moveTo(page, 1180, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'item:watchtower-scrap-2');
  await page.getByTestId('interact-button').click();
  await moveTo(page, 1370, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'mechanism:watchtower-mechanism');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('adventure-notification')).toContainText('watchtower answers');
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-awakening')).toContainText('1/1');
  await expect(page.getByTestId('menu-journal')).toContainText('The tower answers');
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await page.getByTestId('save-local').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  await page.reload();
  await expect(page.getByTestId('save-autosave')).toBeVisible();
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'old-watchtower', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('menu-journal')).toContainText('The tower answers');
  expect(errors).toEqual([]);
});

test('raised forest platforms support a real jump route to the field note', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await createTraveller(page);
  await moveTo(page, 650, 'right');
  await acceptEiraQuest(page);
  await moveTo(page, 1840, 'right');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest', { timeout: 20_000 });
  await moveTo(page, 450, 'right');
  await page.getByTestId('game-canvas').click();
  await page.keyboard.down('Space');
  await page.waitForTimeout(180);
  await page.keyboard.up('Space');
  await page.waitForFunction(() => {
    const position = document.querySelector('[data-testid="player-position"]');
    return position?.getAttribute('data-grounded') === 'true' && Number(position.getAttribute('data-y')) < 400;
  }, undefined, { timeout: 5000 });
  await moveTo(page, 560, 'right');
  await page.keyboard.down('ArrowRight');
  await page.keyboard.press('Space');
  await page.waitForFunction(() => Number(document.querySelector('[data-testid="player-position"]')?.getAttribute('data-x')) >= 800, undefined, { timeout: 5000 });
  await page.keyboard.up('ArrowRight');
  await page.waitForFunction(() => {
    const position = document.querySelector('[data-testid="player-position"]');
    return position?.getAttribute('data-grounded') === 'true' && Number(position.getAttribute('data-y')) < 350;
  }, undefined, { timeout: 5000 });
  await moveTo(page, 900, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'item:forest-note');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('adventure-notification')).toContainText('Moss-covered field note');
  expect(errors).toEqual([]);
});

test.describe('mobile adventure controls', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('touch movement, jumping and interaction operate the adventure', async ({ page }) => {
    test.setTimeout(60_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await createTraveller(page);
    const jump = page.getByTestId('touch-jump');
    await expect(jump).toBeVisible();
    const jumpBox = await jump.boundingBox();
    if (!jumpBox) throw new Error('Jump control has no layout box.');
    await page.touchscreen.tap(jumpBox.x + jumpBox.width / 2, jumpBox.y + jumpBox.height / 2);
    await page.waitForTimeout(180);
    expect(await page.getByTestId('player-position').getAttribute('data-grounded')).toBe('false');
    await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');

    const right = page.getByTestId('touch-right');
    const rightBox = await right.boundingBox();
    if (!rightBox) throw new Error('Movement control has no layout box.');
    const cdp = await page.context().newCDPSession(page);
    const point = { x: rightBox.x + rightBox.width / 2, y: rightBox.y + rightBox.height / 2 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
    await page.waitForFunction(() => Number(document.querySelector('[data-testid="player-position"]')?.getAttribute('data-x')) >= 650, undefined, { timeout: 10_000 });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:eira');
    const interactBox = await page.getByTestId('interact-button').boundingBox();
    if (!interactBox) throw new Error('Interaction prompt has no layout box.');
    await page.touchscreen.tap(interactBox.x + interactBox.width / 2, interactBox.y + interactBox.height / 2);
    await expect(page.getByTestId('dialogue-panel')).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test('three real note pickups unlock Eira’s turn-in and persist the reward', async ({ page }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await createTraveller(page);
  const jumpInPlace = async (maxY: number): Promise<void> => {
    await page.getByTestId('game-canvas').click();
    await page.keyboard.down('Space');
    await page.waitForTimeout(180);
    await page.keyboard.up('Space');
    await page.waitForFunction((maxY) => {
      const position = document.querySelector('[data-testid="player-position"]');
      return position?.getAttribute('data-grounded') === 'true' && Number(position.getAttribute('data-y')) < maxY;
    }, maxY, { timeout: 5000 });
  };
  const jumpRight = async (targetX: number, maxY: number): Promise<void> => {
    await page.keyboard.down('ArrowRight');
    await page.keyboard.press('Space');
    await page.waitForFunction((targetX) => Number(document.querySelector('[data-testid="player-position"]')?.getAttribute('data-x')) >= targetX, targetX, { timeout: 5000 });
    await page.keyboard.up('ArrowRight');
    await page.waitForFunction((maxY) => {
      const position = document.querySelector('[data-testid="player-position"]');
      return position?.getAttribute('data-grounded') === 'true' && Number(position.getAttribute('data-y')) < maxY;
    }, maxY, { timeout: 5000 });
  };

  await moveTo(page, 520, 'right');
  await page.getByTestId('interact-button').click();
  await moveTo(page, 650, 'right');
  await acceptEiraQuest(page);
  // Activate Havenwood before leaving so the return trip can use the real network.
  await moveTo(page, 790, 'right');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('menu-travel')).toBeVisible();
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await moveTo(page, 1840, 'right');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest', { timeout: 20_000 });
  await moveTo(page, 230, 'right');
  await page.getByTestId('interact-button').click();
  await page.getByRole('button', { name: 'Back to journey' }).click();

  await moveTo(page, 450, 'right');
  await jumpInPlace(400);
  await moveTo(page, 560, 'right');
  await jumpRight(800, 350);
  await moveTo(page, 900, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'item:forest-note');
  await page.getByTestId('interact-button').click();
  await moveTo(page, 2140, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'exit:to-watchtower');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'old-watchtower', { timeout: 20_000 });

  await moveTo(page, 450, 'right');
  await jumpInPlace(400);
  await moveTo(page, 530, 'right');
  await jumpRight(800, 340);
  await moveTo(page, 840, 'right');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'item:watchtower-note');
  await page.getByTestId('interact-button').click();
  await moveTo(page, 250, 'left');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'travel:watchtower-waystone');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('travel-havenwood')).toBeEnabled();
  await page.getByTestId('travel-havenwood').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');

  await moveTo(page, 650, 'left');
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:eira');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('You found all three');
  await page.getByTestId('dialogue-choice-return-notes').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('archive lens');
  await page.getByTestId('dialogue-continue').click();
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-lost-field-notes')).toHaveAttribute('data-status', 'completed');
  await expect(page.getByTestId('menu-journal')).toContainText('A place without a map');
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await page.getByTestId('save-local').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  await page.reload();
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-lost-field-notes')).toHaveAttribute('data-status', 'completed');
  expect(errors).toEqual([]);
});
