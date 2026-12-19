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

async function interact(page: Page, id: string): Promise<void> {
  const button = page.getByTestId('interact-button');
  await expect(button).toHaveAttribute('data-interaction-id', id, { timeout: 12_000 });
  await button.click();
}

async function collect(page: Page, id: string, name: string): Promise<void> {
  await interact(page, id);
  await expect(page.getByTestId('game-session-message')).toContainText(`${name} collected.`);
}

async function continueDialogue(page: Page): Promise<void> {
  await page.getByTestId('dialogue-continue').click();
}

async function closeDialogue(page: Page): Promise<void> {
  const continueButton = page.getByTestId('dialogue-continue');
  if (await continueButton.count()) await continueButton.click();
  await expect(page.getByTestId('dialogue-panel')).toHaveCount(0);
}

async function finishDialogue(page: Page): Promise<void> {
  for (let index = 0; index < 8; index += 1) {
    if (await page.getByTestId('dialogue-panel').count() === 0) return;
    await page.getByTestId('dialogue-continue').click();
    await page.waitForTimeout(80);
  }
  throw new Error('Dialogue did not close after eight real continue actions.');
}

async function pulse(page: Page, expectedMessage: string): Promise<void> {
  await page.keyboard.press('q');
  await expect(page.getByTestId('game-session-message')).toContainText(expectedMessage, { timeout: 5000 });
}

async function tapTouchControl(page: Page, id: string): Promise<void> {
  const box = await page.getByTestId(id).boundingBox();
  if (!box) throw new Error(`${id} has no mobile layout box.`);
  const cdp = await page.context().newCDPSession(page);
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await cdp.detach();
}

async function activateWaystone(page: Page, id: string): Promise<void> {
  await interact(page, id);
  await expect(page.getByTestId('menu-travel')).toBeVisible();
  await page.getByRole('button', { name: 'Back to journey' }).click();
}

async function jumpInPlace(page: Page, maxY: number): Promise<void> {
  await page.getByTestId('game-canvas').click();
  await page.keyboard.down('Space');
  await page.waitForTimeout(180);
  await page.keyboard.up('Space');
  await page.waitForFunction((maxY) => {
    const position = document.querySelector('[data-testid="player-position"]');
    return position?.getAttribute('data-grounded') === 'true' && Number(position.getAttribute('data-y')) < maxY;
  }, maxY, { timeout: 6000 });
}

async function jumpRight(page: Page, targetX: number, maxY: number): Promise<void> {
  await page.keyboard.down('Space');
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(40);
  await page.keyboard.up('Space');
  await page.waitForFunction((targetX) => Number(document.querySelector('[data-testid="player-position"]')?.getAttribute('data-x')) >= targetX, targetX, { timeout: 6000 });
  await page.keyboard.up('ArrowRight');
  await page.waitForFunction((maxY) => {
    const position = document.querySelector('[data-testid="player-position"]');
    return position?.getAttribute('data-grounded') === 'true' && Number(position.getAttribute('data-y')) < maxY;
  }, maxY, { timeout: 6000 });
}

test('continuous full current-chapter playthrough reaches a real ending', async ({ page }) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  const evidence: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  let screenshotIndex = 0;
  const mark = async (label: string): Promise<void> => {
    evidence.push(label);
    console.log(`PLAYTEST: ${label}`);
    screenshotIndex += 1;
    await page.screenshot({ path: `test-results/playthrough/${String(screenshotIndex).padStart(2, '0')}-${label.replaceAll(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`, fullPage: true });
  };

  // Create and customize a traveller through the actual creator.
  await page.goto('/');
  await page.getByRole('button', { name: 'New journey', exact: true }).click();
  await page.getByTestId('character-name').fill('Playtest Rook');
  await page.getByLabel('Optional title or nickname').fill('Road-watcher');
  await page.getByRole('button', { name: 'wanderer', exact: true }).click();
  await page.getByRole('button', { name: 'side', exact: true }).click();
  await page.getByRole('button', { name: 'ready', exact: true }).click();
  await mark('creator-preview');
  await page.getByTestId('confirm-character').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');

  // Havenwood: first note, main/side quest offers, lore, relationships and waystone.
  await moveTo(page, 520);
  await collect(page, 'item:havenwood-note', 'Rain-warped field note');
  await moveTo(page, 650);
  await interact(page, 'npc:eira');
  await page.getByTestId('dialogue-choice-what-making').click();
  await continueDialogue(page);
  await page.getByTestId('dialogue-choice-accept').click();
  await continueDialogue(page);
  await expect(page.getByTestId('dialogue-panel')).toHaveCount(0);
  await moveTo(page, 790);
  await activateWaystone(page, 'travel:havenwood-square');

  await moveTo(page, 1110);
  await interact(page, 'npc:kael');
  for (let index = 0; index < 5; index += 1) await continueDialogue(page);
  await page.getByTestId('dialogue-choice-accept-kael').click();
  await closeDialogue(page);

  await moveTo(page, 1370);
  await interact(page, 'npc:mira');
  await continueDialogue(page);
  await page.getByTestId('dialogue-choice-ask-veyra').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('energy returns too quickly');
  await closeDialogue(page);
  await interact(page, 'npc:mira');
  await continueDialogue(page);
  await page.getByTestId('dialogue-choice-help-mira').click();
  await closeDialogue(page);

  await moveTo(page, 1640);
  await interact(page, 'npc:orren');
  await page.getByTestId('dialogue-choice-ask-beyond').click();
  await closeDialogue(page);
  await interact(page, 'npc:orren');
  await expect(page.getByTestId('dialogue-panel')).toContainText('The road is still there');
  await page.getByTestId('dialogue-choice-ask-road').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('warning can be care');
  await closeDialogue(page);
  await interact(page, 'npc:orren');
  await expect(page.getByTestId('dialogue-panel')).toContainText('You listen before you leap');
  evidence.push('Orren trust boundary exercised: repeat dialogue at trust 2 offers a real listening branch; trust 3 unlocks the trusted node.');
  await closeDialogue(page);
  await mark('havenwood-cast-and-quests');

  await moveTo(page, 1840);
  await interact(page, 'exit:to-whispering-forest');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest', { timeout: 20_000 });

  // Forest: waystone, ground herb, raised note, signal and real combat.
  await moveTo(page, 230);
  await activateWaystone(page, 'travel:forest-waystone');
  await moveTo(page, 530);
  await collect(page, 'item:forest-herb-1', 'Silverleaf');
  await moveTo(page, 450);
  await jumpInPlace(page, 400);
  await moveTo(page, 560);
  await jumpRight(page, 800, 350);
  await moveTo(page, 900);
  await collect(page, 'item:forest-note', 'Moss-covered field note');
  await moveTo(page, 1100);
  await interact(page, 'mechanism:forest-signal');
  await expect(page.getByTestId('enemy-moss-skitter')).toBeVisible();
  await moveTo(page, 1400);
  await page.keyboard.down('Shift');
  const enemy = page.getByTestId('enemy-moss-skitter');
  await expect(enemy).toHaveAttribute('data-state', 'telegraph', { timeout: 8000 });
  await expect(page.getByTestId('player-health')).toHaveAttribute('data-health', '95', { timeout: 5000 });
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
  await mark('forest-note-signal-and-combat');

  // The third herb requires a real jump from the lower platform to the high eastern platform.
  await moveTo(page, 1320, 'left');
  await collect(page, 'item:forest-herb-2', 'Silverleaf');
  await jumpInPlace(page, 400);
  await moveTo(page, 1340);
  await jumpRight(page, 1600, 340);
  await moveTo(page, 1710);
  await collect(page, 'item:forest-herb-3', 'Silverleaf');
  await mark('forest-third-herb-platform-route');

  await moveTo(page, 2140);
  await interact(page, 'exit:to-watchtower');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'old-watchtower', { timeout: 20_000 });

  // Watchtower: both gears, raised note, mechanism and return waystone.
  await moveTo(page, 250);
  await activateWaystone(page, 'travel:watchtower-waystone');
  await moveTo(page, 500);
  await collect(page, 'item:watchtower-scrap-1', 'Ancient gear');
  await moveTo(page, 450, 'left');
  await jumpInPlace(page, 400);
  await moveTo(page, 530);
  await jumpRight(page, 800, 340);
  await moveTo(page, 840);
  await collect(page, 'item:watchtower-note', 'Watchtower field note');
  await moveTo(page, 1180);
  await collect(page, 'item:watchtower-scrap-2', 'Ancient gear');
  await moveTo(page, 1370);
  await interact(page, 'mechanism:watchtower-mechanism');
  await expect(page.getByTestId('adventure-notification')).toContainText('watchtower answers');
  await mark('watchtower-gears-note-and-mechanism');
  await moveTo(page, 250, 'left');
  await interact(page, 'travel:watchtower-waystone');
  await expect(page.getByTestId('travel-havenwood')).toBeEnabled();
  await page.getByTestId('travel-havenwood').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood', { timeout: 20_000 });

  // Return to every quest giver and attempt to advance the main quest.
  await moveTo(page, 650, 'left');
  await interact(page, 'npc:eira');
  await expect(page.getByTestId('dialogue-panel')).toContainText('You found all three');
  await page.getByTestId('dialogue-choice-return-notes').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('archive lens');
  await closeDialogue(page);
  await interact(page, 'npc:eira');
  await expect(page.getByTestId('dialogue-panel')).toContainText('watchtower record contradicts');
  await page.getByTestId('dialogue-choice-ask-records').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('old road forgotten');
  await closeDialogue(page);
  evidence.push('Main-quest continuation attempted: Eira offers another record conversation, not a Signature shrine or dungeon route.');

  await moveTo(page, 1110);
  await interact(page, 'npc:kael');
  await expect(page.getByTestId('dialogue-panel')).toContainText('Those are the ones');
  await page.getByTestId('dialogue-choice-give-gears').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('Nearly fixed becomes actually fixed');
  await closeDialogue(page);

  await moveTo(page, 1370);
  await interact(page, 'npc:mira');
  await expect(page.getByTestId('dialogue-panel')).toContainText('These are healthy sprigs');
  await page.getByTestId('dialogue-choice-give-herbs').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('The village will benefit');
  await page.getByTestId('dialogue-choice-rest').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('health and Veyra are restored');
  await closeDialogue(page);
  await expect(page.getByTestId('player-health')).toHaveText('115/115');
  await mark('all-three-side-quest-turn-ins-and-rest');

  // Preserve the original pre-Signature checkpoint before continuing the same run.
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-lost-field-notes')).toHaveAttribute('data-status', 'completed');
  await expect(page.getByTestId('quest-kael-repair')).toHaveAttribute('data-status', 'completed');
  await expect(page.getByTestId('quest-mira-supplies')).toHaveAttribute('data-status', 'completed');
  await expect(page.getByTestId('quest-awakening')).toHaveAttribute('data-status', 'active');
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Signature' })).toContainText('0/1');
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Confront the disturbance' })).toContainText('0/1');
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Return to Eira' })).toContainText('0/1');
  await expect(page.getByTestId('menu-journal')).toContainText('A place without a map');
  await expect(page.getByTestId('menu-journal')).toContainText('The tower answers');
  await expect(page.getByTestId('menu-journal')).toContainText('The cost of power');
  await expect(page.getByTestId('menu-journal')).toContainText('Orren’s unfinished road');
  await expect(page.getByTestId('menu-journal')).toContainText('The notes returned');
  await expect(page.getByTestId('menu-journal')).toContainText('Nearly fixed, actually fixed');
  await expect(page.getByTestId('menu-journal')).toContainText('Silverleaf delivered');
  await expect(page.getByTestId('menu-journal')).not.toContainText('quest-complete:');
  await mark('pre-signature-journal-checkpoint');
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await expect(page.getByTestId('hud-level')).toContainText('150 XP');
  await page.getByTestId('open-pause').click();
  await expect(page.getByTestId('menu-pause')).toContainText('Level 2');
  await expect(page.getByTestId('menu-pause')).toContainText('40 marks');
  await expect(page.getByTestId('menu-pause')).toContainText('Archive lens');
  await expect(page.getByTestId('menu-pause')).toContainText('Kael’s reinforcement');
  await expect(page.getByTestId('menu-pause')).toContainText('Skitter fang');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();

  // Continue through the real watchtower-to-Signature route in the same session.
  await moveTo(page, 790, 'left');
  await interact(page, 'travel:havenwood-square');
  await page.getByTestId('travel-old-watchtower').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'old-watchtower', { timeout: 20_000 });
  await moveTo(page, 1510);
  await interact(page, 'exit:to-shrine');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'first-resonance-shrine', { timeout: 20_000 });
  await moveTo(page, 330);
  await interact(page, 'mechanism:shrine-intro');
  await finishDialogue(page);
  await expect(page.getByTestId('trial-progress')).toHaveAttribute('data-completed', '0');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(180);
  await expectMobileStatusAboveCanvas(page);
  await page.screenshot({ path: 'test-results/playthrough/detail-mobile-trial-390x844.png', fullPage: true });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(180);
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
  await expect(page.getByTestId('trial-progress')).toHaveCount(0);
  await mark('signature-awakening-and-real-tutorial');
  await moveTo(page, 1700);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByTestId('touch-ability')).toBeVisible();
  await expectMobileStatusAboveCanvas(page);
  await page.screenshot({ path: 'test-results/playthrough/detail-mobile-pulse-390x844.png', fullPage: true });
  await tapTouchControl(page, 'touch-ability');
  await expect(page.getByTestId('game-session-message')).toContainText('road to Forgotten Roots');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(180);
  await moveTo(page, 1910);
  await interact(page, 'exit:to-roots');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'forgotten-roots', { timeout: 20_000 });

  // Dungeon waystone, clue, checkpoint, wrong-order recovery and ordered solution.
  await moveTo(page, 200);
  await activateWaystone(page, 'travel:roots-waystone');
  await moveTo(page, 300);
  await interact(page, 'mechanism:roots-inscription');
  await expect(page.getByTestId('game-session-message')).toContainText('Leaf reaches');
  await moveTo(page, 430);
  await interact(page, 'mechanism:roots-checkpoint');
  await expect(page.getByTestId('player-health')).toHaveText('115/115');
  await moveTo(page, 1100);
  await pulse(page, 'Wrong pattern');
  await moveTo(page, 800, 'left');
  await pulse(page, 'Leaf reaches');
  await moveTo(page, 1100);
  await pulse(page, 'Stone endures');
  await moveTo(page, 1400);
  await pulse(page, 'arena road opens');

  // Suffer a real knockout after the sanctuary, verify checkpoint recovery, then return and fight.
  await moveTo(page, 1640);
  const rootEnemy = page.getByTestId('enemy-root-skitter');
  await expect(page.getByTestId('game-session-message')).toContainText('recorded sanctuary', { timeout: 45_000 });
  await expect(page.getByTestId('player-health')).toHaveText('115/115');
  await expect(page.getByTestId('player-veyra')).toHaveText('62/62');
  await page.waitForFunction(() => {
    const position = document.querySelector('[data-testid="player-position"]');
    const x = Number(position?.getAttribute('data-x'));
    return x >= 400 && x <= 460 && position?.getAttribute('data-grounded') === 'true';
  });
  await expect(rootEnemy).toHaveAttribute('data-health', '42');
  evidence.push('Roots checkpoint knockout: real enemy damage caused recovery at x≈430 with 115/115 health, 62/62 Veyra, and transient root-skitter HP reset to 42.');
  await moveTo(page, 1640);
  await page.keyboard.down('Shift');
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
  await mark('roots-puzzle-dungeon-enemy-and-optional-cache');
  await moveTo(page, 2290);
  await interact(page, 'exit:to-arena');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'thornwarden-arena', { timeout: 20_000 });

  // Rest, activate the arena waystone, and fight every boss phase with real input.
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
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(180);
  await expectMobileStatusAboveCanvas(page);
  await page.screenshot({ path: 'test-results/playthrough/detail-mobile-thornwarden-390x844.png', fullPage: true });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.waitForTimeout(180);
  // A real boss knockout verifies arena checkpoint recovery and transient boss reset.
  await expect(page.getByTestId('game-session-message')).toContainText('recorded sanctuary', { timeout: 45_000 });
  await expect(page.getByTestId('player-health')).toHaveText('115/115');
  await expect(page.getByTestId('player-veyra')).toHaveText('62/62');
  await expect(boss).toHaveAttribute('data-health', '168');
  await expect(boss).toHaveAttribute('data-phase', '1');
  await page.waitForFunction(() => {
    const position = document.querySelector('[data-testid="player-position"]');
    const x = Number(position?.getAttribute('data-x'));
    return x >= 320 && x <= 380 && position?.getAttribute('data-grounded') === 'true';
  });
  evidence.push('Arena checkpoint knockout: real Thornwarden damage caused recovery at x≈350 with restored resources; boss HP reset to 168 and phase 1 without a story reward.');
  await moveTo(page, 600);
  await interact(page, 'mechanism:thornwarden-presence');
  await expect(page.getByTestId('dialogue-panel')).toHaveCount(0);
  await expect(page.getByTestId('game-session-message')).toContainText('already awake');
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
    if (phase === 2 || phase === 3) await page.screenshot({ path: `test-results/playthrough/detail-thornwarden-phase-${phase}.png`, fullPage: true });
    await page.keyboard.press('k');
    await page.waitForTimeout(700);
  }
  await page.keyboard.up('Shift');
  await expect(boss).toHaveCount(0, { timeout: 10_000 });
  expect(observedPhases.has(2)).toBe(true);
  expect(observedPhases.has(3)).toBe(true);
  await expect(page.getByTestId('game-session-message')).toContainText('return to Eira');
  await mark('thornwarden-three-phases-and-post-boss-state');

  // Use the post-boss world route and conclude through Eira, not a test command.
  await moveTo(page, 1120);
  await interact(page, 'mechanism:roots-heart');
  await expect(page.getByTestId('game-session-message')).toContainText('roots-heart beats steadily');
  await moveTo(page, 1320);
  await interact(page, 'exit:to-havenwood');
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood', { timeout: 20_000 });
  await moveTo(page, 650, 'left');
  await interact(page, 'npc:eira');
  await page.getByTestId('dialogue-choice-conclude-awakening').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('chapter has reached its ending');
  await finishDialogue(page);
  await expect(page.getByTestId('chapter-ending')).toBeVisible();
  await expect(page.getByTestId('chapter-ending')).toContainText('Verdant Pulse');
  await expect(page.getByTestId('chapter-ending')).toContainText('Disturbance ended');
  await mark('real-chapter-ending-panel');
  await page.getByTestId('ending-save').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  await page.getByTestId('continue-post-chapter').click();

  // Verify final quest, journal, Signature and optional rewards before reload.
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  for (const questId of ['awakening', 'lost-field-notes', 'kael-repair', 'mira-supplies']) {
    await expect(page.getByTestId(`quest-${questId}`)).toHaveAttribute('data-status', 'completed');
  }
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Signature' })).toContainText('1/1');
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Confront the disturbance' })).toContainText('1/1');
  await expect(page.getByTestId('quest-awakening').locator('.objective-row').filter({ hasText: 'Return to Eira' })).toContainText('1/1');
  await expect(page.getByTestId('menu-journal')).toContainText('Verdant Pulse');
  await expect(page.getByTestId('menu-journal')).toContainText('Leaf, Stone, Star');
  await expect(page.getByTestId('menu-journal')).toContainText('The moss-hidden memory');
  await expect(page.getByTestId('menu-journal')).toContainText('The guardian lowers its crown');
  await expect(page.getByTestId('menu-journal')).toContainText('A steady root-heart');
  await expect(page.getByTestId('menu-journal')).toContainText('Verdant Reach: The Awakening — concluded');
  await expect(page.getByTestId('menu-journal')).not.toContainText('quest-complete:');
  await mark('completed-journal-and-chapter-record');
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await page.getByTestId('open-pause').click();
  await expect(page.getByTestId('menu-pause')).toContainText('Verdant Pulse');
  await expect(page.getByTestId('menu-pause')).toContainText('Heartroot seed');
  await expect(page.getByTestId('menu-pause')).toContainText('Root-memory tablet');
  await page.getByRole('button', { name: 'Resume', exact: true }).click();

  // Load the real ending save and verify persistent post-chapter world state.
  await page.reload();
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'havenwood');
  await expect(page.getByTestId('hud-signature')).toHaveAttribute('data-signature', 'verdant-pulse');
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('quest-awakening')).toHaveAttribute('data-status', 'completed');
  await expect(page.getByTestId('menu-journal')).toContainText('Verdant Reach: The Awakening — concluded');
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await interact(page, 'npc:eira');
  await expect(page.getByTestId('dialogue-panel')).toContainText('The account is safe');
  await closeDialogue(page);

  // Fast travel through the actual network; no enemy or boss may respawn.
  await moveTo(page, 790);
  await activateWaystone(page, 'travel:havenwood-square');
  await interact(page, 'travel:havenwood-square');
  await page.getByTestId('travel-thornwarden-arena').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'thornwarden-arena', { timeout: 20_000 });
  await expect(page.getByTestId('enemy-thornwarden')).toHaveCount(0);
  await interact(page, 'travel:arena-waystone');
  await page.getByTestId('travel-forgotten-roots').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'forgotten-roots', { timeout: 20_000 });
  await expect(page.getByTestId('enemy-root-skitter')).toHaveCount(0);
  await interact(page, 'travel:roots-waystone');
  await page.getByTestId('travel-whispering-forest').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-map', 'whispering-forest', { timeout: 20_000 });
  await expect(page.getByTestId('enemy-moss-skitter')).toHaveCount(0);
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');
  await mark('reload-post-chapter-travel-and-no-enemy-respawns');

  evidence.push('FULL CURRENT CHAPTER PLAYED CONTINUOUSLY: creator, all established side quests and optional combat, Signature trial, ability gates, dungeon puzzle/checkpoint, optional cache, all Thornwarden phases, real chapter ending, ending save/reload, post-chapter dialogue and no-respawn travel passed. This is not full-original-game acceptance: the introductory cinematic, later regions, remaining Signature/mastery systems, audio/production assets, companions, rivals, Crownless Hunt, Uncrowned, endgame and New Game Plus remain unimplemented.');
  test.info().annotations.push({ type: 'playtest-scope', description: evidence[evidence.length - 1] });
  await test.info().attach('continuous-playtest-evidence', { body: evidence.join('\n'), contentType: 'text/plain' });
  expect(errors).toEqual([]);
});
