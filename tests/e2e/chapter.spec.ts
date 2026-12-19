import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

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

async function interact(page: Page, id: string): Promise<void> {
  const button = page.getByTestId('interact-button');
  await expect(button).toHaveAttribute('data-interaction-id', id, { timeout: 12_000 });
  await button.click();
}

async function finishDialogue(page: Page): Promise<void> {
  for (let index = 0; index < 8; index += 1) {
    if (await page.getByTestId('dialogue-panel').count() === 0) return;
    await page.getByTestId('dialogue-continue').click();
    await page.waitForTimeout(80);
  }
  throw new Error('Dialogue did not close after eight real continue actions.');
}

async function activateWaystone(page: Page, id: string): Promise<void> {
  await interact(page, id);
  await expect(page.getByTestId('menu-travel')).toBeVisible();
  await page.getByRole('button', { name: 'Back to journey' }).click();
}

async function pulse(page: Page, expectedMessage: string): Promise<void> {
  await page.keyboard.press('q');
  await expect(page.getByTestId('game-session-message')).toContainText(expectedMessage, { timeout: 5000 });
}

test('continuous main chapter reaches a real ending and persists post-boss state', async ({ page }) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mkdir('test-results/chapter', { recursive: true });
  const capture = async (name: string): Promise<void> => { await page.screenshot({ path: `test-results/chapter/${name}.png` }); };

  // New game and the real main-quest route; no state or position injection.
  await page.goto('/');
  await page.getByRole('button', { name: 'New journey', exact: true }).click();
  await page.getByTestId('character-name').fill('Chapter Rook');
  await page.getByTestId('confirm-character').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');
  await moveTo(page, 650);
  await interact(page, 'npc:eira');
  await page.getByTestId('dialogue-choice-what-making').click();
  await page.getByTestId('dialogue-continue').click();
  await page.getByTestId('dialogue-choice-accept').click();
  await finishDialogue(page);
  await moveTo(page, 790);
  await activateWaystone(page, 'travel:havenwood-square');
  await moveTo(page, 1840);
  await interact(page, 'exit:to-whispering-forest');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest');
  await moveTo(page, 2140);
  await interact(page, 'exit:to-watchtower');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'old-watchtower');
  await moveTo(page, 1340);
  await interact(page, 'mechanism:watchtower-mechanism');
  await expect(page.getByTestId('game-session-message')).toContainText('mechanism turns');
  await moveTo(page, 1510);
  await interact(page, 'exit:to-shrine');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'first-resonance-shrine');

  // Signature story event and three actual controller actions.
  await moveTo(page, 330);
  await interact(page, 'mechanism:shrine-intro');
  await finishDialogue(page);
  await expect(page.getByTestId('trial-progress')).toHaveAttribute('data-completed', '0');
  await moveTo(page, 600);
  await page.keyboard.press('Space');
  await expect(page.getByTestId('trial-progress')).toHaveAttribute('data-completed', '1');
  await moveTo(page, 900);
  await page.keyboard.press('j');
  await expect(page.getByTestId('trial-progress')).toHaveAttribute('data-completed', '2');
  await moveTo(page, 1200);
  await page.keyboard.press('l');
  await expect(page.getByTestId('trial-progress')).toHaveAttribute('data-completed', '3');
  await moveTo(page, 1450);
  await interact(page, 'mechanism:shrine-heart');
  await finishDialogue(page);
  await expect(page.getByTestId('hud-signature')).toHaveAttribute('data-signature', 'verdant-pulse');
  await expect(page.getByTestId('hud-signature')).toHaveAttribute('data-abilities', 'veyra-pulse');
  await capture('01-signature-awakened');

  // The same Q action opens the main seal; cooldown cannot charge twice.
  await moveTo(page, 1700);
  await pulse(page, 'road to Forgotten Roots');
  const spentVeyra = await page.getByTestId('player-veyra').getAttribute('data-veyra');
  await page.keyboard.press('q');
  await expect(page.getByTestId('game-session-message')).toContainText('recovering');
  await expect(page.getByTestId('player-veyra')).toHaveAttribute('data-veyra', spentVeyra ?? '');
  await moveTo(page, 1910);
  await interact(page, 'exit:to-roots');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'forgotten-roots');

  // Read the clue, rest at a real checkpoint, and verify wrong-order recovery.
  await moveTo(page, 300);
  await interact(page, 'mechanism:roots-inscription');
  await expect(page.getByTestId('game-session-message')).toContainText('Leaf reaches');
  await moveTo(page, 430);
  await interact(page, 'mechanism:roots-checkpoint');
  await expect(page.getByTestId('player-health')).toHaveText('100/100');
  await moveTo(page, 1100);
  await pulse(page, 'Wrong pattern');
  await moveTo(page, 800, 'left');
  await pulse(page, 'Leaf reaches');
  await moveTo(page, 1100);
  await pulse(page, 'Stone endures');
  await moveTo(page, 1400);
  await pulse(page, 'arena road opens');
  await capture('02-root-seal-puzzle');

  // A real dungeon enemy guards the optional ability-cache route.
  await moveTo(page, 1640);
  await page.keyboard.down('Shift');
  const rootEnemy = page.getByTestId('enemy-root-skitter');
  await expect(rootEnemy).toHaveAttribute('data-state', 'telegraph', { timeout: 10_000 });
  await page.keyboard.press('k');
  await expect(rootEnemy).toHaveAttribute('data-health', '17');
  await page.waitForTimeout(700);
  await page.keyboard.press('j');
  await expect(rootEnemy).toHaveAttribute('data-health', '3');
  await page.waitForTimeout(420);
  await page.keyboard.press('j');
  await page.keyboard.up('Shift');
  await expect(rootEnemy).toHaveCount(0);
  await moveTo(page, 1990);
  await pulse(page, 'optional root cache');
  await page.getByTestId('open-pause').click();
  await expect(page.getByTestId('menu-pause')).toContainText('Root-memory tablet');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();
  await moveTo(page, 2290);
  await interact(page, 'exit:to-arena');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'thornwarden-arena');

  // Activate the arena waystone and sanctuary before the boss.
  await moveTo(page, 350);
  await interact(page, 'mechanism:arena-checkpoint');
  await moveTo(page, 180, 'left');
  await activateWaystone(page, 'travel:arena-waystone');
  await moveTo(page, 600);
  await interact(page, 'mechanism:thornwarden-presence');
  await page.getByTestId('dialogue-choice-end-disturbance').click();
  await finishDialogue(page);
  const boss = page.getByTestId('enemy-thornwarden');
  await expect(boss).toBeVisible();
  await page.keyboard.down('Shift');
  await expect(boss).toHaveAttribute('data-state', 'telegraph', { timeout: 12_000 });
  await page.keyboard.press('q');
  await expect(page.getByTestId('game-session-message')).toContainText('interrupted');
  await expect(boss).toHaveAttribute('data-state', 'recover');
  await page.keyboard.press('k');

  const observedPhases = new Set<number>();
  for (let index = 0; index < 14 && await boss.count() > 0; index += 1) {
    const phase = Number(await boss.getAttribute('data-phase'));
    if (phase) observedPhases.add(phase);
    if (phase === 2) await capture('03-thornwarden-phase-two');
    if (phase === 3) await capture('04-thornwarden-phase-three');
    await page.keyboard.press('k');
    await page.waitForTimeout(700);
  }
  await page.keyboard.up('Shift');
  await expect(boss).toHaveCount(0, { timeout: 10_000 });
  expect(observedPhases.has(2)).toBe(true);
  expect(observedPhases.has(3)).toBe(true);
  await expect(page.getByTestId('game-session-message')).toContainText('return to Eira');

  // Post-boss world interaction, return road, dialogue conclusion and ending panel.
  await moveTo(page, 1120);
  await interact(page, 'mechanism:roots-heart');
  await expect(page.getByTestId('game-session-message')).toContainText('roots-heart beats steadily');
  await moveTo(page, 1320);
  await interact(page, 'exit:to-havenwood');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood');
  await moveTo(page, 650, 'left');
  await interact(page, 'npc:eira');
  await page.getByTestId('dialogue-choice-conclude-awakening').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('chapter has reached its ending');
  await finishDialogue(page);
  await expect(page.getByTestId('chapter-ending')).toBeVisible();
  await expect(page.getByTestId('chapter-ending')).toContainText('Verdant Pulse');
  await expect(page.getByTestId('chapter-ending')).toContainText('Disturbance ended');
  await capture('05-chapter-ending');
  await page.getByTestId('ending-save').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  await page.getByTestId('continue-post-chapter').click();
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-awakening')).toHaveAttribute('data-status', 'completed');
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Signature' })).toContainText('1/1');
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Confront the disturbance' })).toContainText('1/1');
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Return to Eira' })).toContainText('1/1');
  await expect(page.getByTestId('menu-journal')).toContainText('The guardian lowers its crown');
  await page.getByRole('button', { name: 'Back to journey' }).click();

  // Reload the actual ending save, verify post-chapter dialogue and no boss respawn.
  await page.reload();
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood');
  await expect(page.getByTestId('hud-signature')).toHaveAttribute('data-signature', 'verdant-pulse');
  await interact(page, 'npc:eira');
  await expect(page.getByTestId('dialogue-panel')).toContainText('The account is safe');
  await page.getByTestId('dialogue-choice-post-chapter-notes').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('Any pages yet');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('dialogue-panel')).toHaveCount(0);
  await moveTo(page, 790);
  await activateWaystone(page, 'travel:havenwood-square');
  await interact(page, 'travel:havenwood-square');
  await page.getByTestId('travel-thornwarden-arena').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'thornwarden-arena');
  await expect(page.getByTestId('enemy-thornwarden')).toHaveCount(0);
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');
  await capture('06-post-chapter-reload-no-boss-respawn');
  expect(errors).toEqual([]);
});
