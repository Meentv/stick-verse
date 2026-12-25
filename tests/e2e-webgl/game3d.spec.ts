import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { createInitialState3D } from '../../src/game3d/state/GameState3D';

type CdpSession = Awaited<ReturnType<BrowserContext['newCDPSession']>>;

interface StoredEnvelopeDiagnostic {
  schemaVersion: number;
  state: {
    journal: string[];
    world?: { timeMinutes: number };
    npcs?: Record<string, { trust?: number; respect?: number; memories: string[] }>;
  };
}

const state = (page: Page) => page.getByTestId('game3d-state');
const numberAttribute = async (page: Page, name: string): Promise<number> => Number(await state(page).getAttribute(name));

async function startNew(page: Page, touch = false): Promise<void> {
  await page.goto('/', { waitUntil: 'networkidle' });
  if (touch) await page.getByTestId('game3d-new').tap();
  else await page.getByTestId('game3d-new').click();
  if (touch) expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByTestId('character-name').fill('Test Traveller');
  if (touch) await page.getByTestId('confirm-character').tap();
  else await page.getByTestId('confirm-character').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
}

async function moveUntil(page: Page, key: string, attribute: string, target: number | string, comparison: 'lt' | 'gt' = 'lt'): Promise<void> {
  if (typeof target === 'string') {
    // Interaction ranges can be exited between a 100 ms diagnostics snapshot and a
    // continuous key-up. Use bounded presses and inspect only a fresh post-key-up
    // snapshot so a transient prompt cannot make the test overshoot its target.
    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
      await page.keyboard.down(key);
      try {
        await page.waitForTimeout(110);
      } finally {
        await page.keyboard.up(key);
      }
      const previousWorldTime = await state(page).getAttribute('data-world-time');
      await page.waitForFunction((previous) => {
        const element = document.querySelector('[data-testid="game3d-state"]');
        return element?.getAttribute('data-world-time') !== previous;
      }, previousWorldTime, { timeout: 2_000, polling: 16 });
      if (await state(page).getAttribute(attribute) === target) return;
    }
    const actual = await state(page).getAttribute(attribute);
    const x = await state(page).getAttribute('data-x');
    const z = await state(page).getAttribute('data-z');
    throw new Error(`Timed out moving ${key} until ${attribute}=${target}; last=${actual}, x=${x}, z=${z}`);
  }

  await page.keyboard.down(key);
  try {
    await page.waitForFunction(({ attribute, target, comparison }) => {
      const element = document.querySelector('[data-testid="game3d-state"]');
      const value = Number(element?.getAttribute(attribute));
      return comparison === 'lt' ? value < target : value > target;
    }, { attribute, target, comparison }, { timeout: 30_000 });
  } finally {
    await page.keyboard.up(key);
  }
  await page.waitForTimeout(180);
}

async function waitForEnemyDistance(page: Page, maximum: number): Promise<void> {
  await page.waitForFunction((maximum) => {
    const element = document.querySelector('[data-testid="game3d-state"]');
    if (!element) return false;
    const dx = Number(element.getAttribute('data-x')) - Number(element.getAttribute('data-enemy-x'));
    const dz = Number(element.getAttribute('data-z')) - Number(element.getAttribute('data-enemy-z'));
    return Math.hypot(dx, dz) <= maximum;
  }, maximum, { timeout: 25_000 });
}

async function seekCinematic(page: Page, time: number): Promise<void> {
  await page.getByTestId('game3d-cinematic-time').evaluate((element, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(element, String(value));
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }, time);
  await expect.poll(() => numberAttribute(page, 'data-cinematic-time')).toBeCloseTo(time, 1);
  await page.waitForTimeout(200);
}

async function setNativeInputValue(page: Page, testId: string, value: string): Promise<void> {
  await page.getByTestId(testId).evaluate((element, nextValue) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(element, nextValue);
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
}

async function seedSchema2Save(page: Page, state: Record<string, unknown>): Promise<void> {
  await page.evaluate(async (legacyState) => {
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('stickverse-3d', 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains('saves')) request.result.createObjectStore('saves', { keyPath: 'slot' });
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const database = request.result;
        const transaction = database.transaction('saves', 'readwrite');
        transaction.objectStore('saves').put({
          slot: 'autosave',
          envelope: { schemaVersion: 2, gameVersion: '0.4.0-3d.2', savedAt: '2026-12-18T12:00:00.000Z', state: legacyState },
        });
        transaction.oncomplete = () => { database.close(); resolve(); };
        transaction.onerror = () => reject(transaction.error);
        transaction.onabort = () => reject(transaction.error);
      };
    });
  }, state);
}

async function storedEnvelope(page: Page): Promise<StoredEnvelopeDiagnostic> {
  return page.evaluate(() => new Promise<StoredEnvelopeDiagnostic>((resolve, reject) => {
    const request = indexedDB.open('stickverse-3d', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const database = request.result;
      const transaction = database.transaction('saves', 'readonly');
      const get = transaction.objectStore('saves').get('autosave');
      let envelope: StoredEnvelopeDiagnostic | undefined;
      get.onsuccess = () => { envelope = get.result?.envelope; };
      get.onerror = () => reject(get.error);
      transaction.oncomplete = () => { database.close(); resolve(envelope as StoredEnvelopeDiagnostic); };
      transaction.onerror = () => reject(transaction.error);
    };
  }));
}

async function capturePng(page: Page, path: string): Promise<Buffer> {
  const pending = page.waitForEvent('download');
  await page.getByTestId('game3d-capture').click();
  const download = await pending;
  await download.saveAs(path);
  const body = await readFile(path);
  expect(body.length).toBeGreaterThan(50_000);
  expect(body.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  return body;
}

async function touchHoldUntil(page: Page, cdp: CdpSession, testId: string, attribute: string, target: number | string): Promise<void> {
  const box = await page.getByTestId(testId).boundingBox();
  if (!box) throw new Error(`Touch control ${testId} has no layout box.`);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  try {
    await page.waitForFunction(({ attribute, target }) => {
      const element = document.querySelector('[data-testid="game3d-state"]');
      return typeof target === 'string' ? element?.getAttribute(attribute) === target : Number(element?.getAttribute(attribute)) < target;
    }, { attribute, target }, { timeout: 30_000 });
  } finally {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
}

test('3D keyboard vertical slice completes and restores local saves', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await startNew(page);
  await expect(state(page)).toHaveAttribute('data-player-name', 'Test Traveller');
  await expect(state(page)).toHaveAttribute('data-weapon-mesh', 'player-training-blade');
  await expect(state(page)).toHaveAttribute('data-height-scale', '1');
  await expect(state(page)).toHaveAttribute('data-skin-color', '#c98e6b');
  await expect(state(page)).toHaveAttribute('data-outfit-color', '#287f7d');
  await page.keyboard.press('m');
  await expect(state(page)).toHaveAttribute('data-audio-state', 'running');
  await expect(state(page)).toHaveAttribute('data-audio-ambient', 'true');
  await page.getByTestId('game3d-mute').click();
  await expect(state(page)).toHaveAttribute('data-muted', 'true');
  await page.getByTestId('game3d-mute').click();
  await expect(state(page)).toHaveAttribute('data-muted', 'false');

  await moveUntil(page, 'w', 'data-interaction-id', 'eira');
  await expect(page.getByTestId('game3d-interact')).toContainText('Speak with Eira');
  await page.keyboard.press('e');
  await expect(page.getByTestId('game3d-dialogue-next')).toBeVisible();
  for (let index = 0; index < 3; index += 1) {
    await page.getByTestId('game3d-dialogue-next').click();
    await page.waitForTimeout(160);
  }
  await expect(state(page)).toHaveAttribute('data-quest', 'defeat-briar');

  await waitForEnemyDistance(page, 4.4);
  await page.keyboard.press('q');
  await expect.poll(() => numberAttribute(page, 'data-enemy-health')).toBe(46);
  await waitForEnemyDistance(page, 2.05);
  await page.keyboard.press('j');
  await expect.poll(() => numberAttribute(page, 'data-enemy-health')).toBe(28);
  await page.waitForTimeout(500);
  await page.keyboard.press('j');
  await expect.poll(() => numberAttribute(page, 'data-enemy-health')).toBe(10);
  await page.waitForTimeout(500);
  await page.keyboard.press('k');
  await expect.poll(() => numberAttribute(page, 'data-enemy-health')).toBe(0);
  await expect(state(page)).toHaveAttribute('data-quest', 'awaken-stone');

  await moveUntil(page, 'd', 'data-x', -1.8);
  await moveUntil(page, 'w', 'data-z', -7.2);
  await expect.poll(() => numberAttribute(page, 'data-pulse-cooldown')).toBeLessThanOrEqual(0);
  const waystoneDistance = Math.hypot(await numberAttribute(page, 'data-x'), await numberAttribute(page, 'data-z') + 10);
  expect(waystoneDistance).toBeLessThanOrEqual(4.2);
  await page.keyboard.press('q');
  await expect(state(page)).toHaveAttribute('data-quest', 'enter-gate');
  await expect(state(page)).toHaveAttribute('data-gate-collision', 'false');

  await page.getByTestId('game3d-save').click();
  await expect(page.getByTestId('game3d-notice')).toContainText('Saved locally');
  await moveUntil(page, 'w', 'data-z', -11.6);
  await moveUntil(page, 'a', 'data-x', -0.15, 'gt');
  await moveUntil(page, 'w', 'data-z', -13.8);
  await expect(page.getByTestId('game3d-interact')).toContainText('Inspect the open root gate');
  await page.keyboard.press('e');
  await expect(page.getByTestId('game3d-notice')).toContainText('Walk forward across the threshold');
  await expect(state(page)).toHaveAttribute('data-quest', 'enter-gate');
  await moveUntil(page, 'w', 'data-z', -16.4);
  await expect(state(page)).toHaveAttribute('data-quest', 'complete');
  await expect(state(page)).toHaveAttribute('data-interaction-id', '');
  await expect(page.getByTestId('game3d-interact')).toHaveCount(0);
  await page.getByTestId('game3d-save').click();
  await expect(page.getByTestId('game3d-notice')).toContainText('Saved locally');
  const savedX = await numberAttribute(page, 'data-x');
  const savedZ = await numberAttribute(page, 'data-z');
  const savedHealth = await numberAttribute(page, 'data-health');
  await page.screenshot({ path: testInfo.outputPath('quest-complete.png') });

  await page.getByTestId('game3d-pause').click();
  await expect(state(page)).toHaveAttribute('data-mode', 'paused');
  await page.getByTestId('game3d-exit').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'title');
  await expect(page.getByTestId('game3d-continue')).toBeEnabled();
  await page.getByTestId('game3d-continue').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
  await expect(state(page)).toHaveAttribute('data-quest', 'complete');
  expect(await numberAttribute(page, 'data-x')).toBeCloseTo(savedX, 3);
  expect(await numberAttribute(page, 'data-z')).toBeCloseTo(savedZ, 3);
  expect(await numberAttribute(page, 'data-health')).toBe(savedHealth);

  await page.keyboard.press('Escape');
  await expect(state(page)).toHaveAttribute('data-mode', 'paused');
  await page.keyboard.down('w');
  await page.waitForTimeout(450);
  await page.keyboard.up('w');
  expect(await numberAttribute(page, 'data-z')).toBeCloseTo(savedZ, 3);
  await page.keyboard.press('Escape');
  await expect(state(page)).toHaveAttribute('data-mode', 'play');

  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.getByTestId('game3d-continue')).toBeEnabled();
  await page.getByTestId('game3d-continue').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
  await expect(state(page)).toHaveAttribute('data-quest', 'complete');
  expect(await numberAttribute(page, 'data-x')).toBeCloseTo(savedX, 3);
  expect(await numberAttribute(page, 'data-z')).toBeCloseTo(savedZ, 3);
  expect(await numberAttribute(page, 'data-health')).toBe(savedHealth);
  expect(errors).toEqual([]);
});

test('3D creator applies live appearance, staff damage, cosmetics, and persistent identity', async ({ page }, testInfo) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByTestId('game3d-new').click();
  const preview = page.getByTestId('character-preview-3d');
  await expect(preview).toBeVisible();
  await expect(preview).toHaveAttribute('data-preview-weapon', 'player-training-blade');
  const initialMeshCount = Number(await preview.getAttribute('data-preview-meshes'));
  await page.getByTestId('character-name').fill('Acolyte Test');

  await page.getByRole('tab', { name: 'Body', exact: true }).click();
  await page.getByTestId('creator-body-proportions').selectOption('tall');
  await setNativeInputValue(page, 'creator-skin-body-colour', '#112233');
  await expect(preview).toHaveAttribute('data-preview-height', '1.08');
  await expect(preview).toHaveAttribute('data-preview-skin', '#112233');

  await page.getByRole('tab', { name: 'Hair', exact: true }).click();
  await page.getByTestId('creator-hairstyle').selectOption('wave');
  await page.getByTestId('creator-hair-accessory').selectOption('beads');
  await page.getByRole('tab', { name: 'Clothing', exact: true }).click();
  await page.getByTestId('creator-outfit-silhouette').selectOption('armor');
  await page.getByTestId('creator-accessory').selectOption('headband');
  await expect(preview).toHaveAttribute('data-preview-headband-rotation-x', '0');
  await page.getByTestId('creator-starting-equipment').selectOption('acolyte-staff');
  await expect(preview).toHaveAttribute('data-preview-weapon', 'player-acolyte-staff');
  await page.getByRole('tab', { name: 'Effects', exact: true }).click();
  await page.getByTestId('creator-cosmetic-idle-effect').selectOption('ripples');
  await expect(preview).toHaveAttribute('data-preview-cosmetics', '2');
  await expect(preview).toHaveAttribute('data-preview-ripple-rotation-x', '0');
  await page.getByTestId('creator-cosmetic-idle-effect').selectOption('motes');
  await expect(preview).toHaveAttribute('data-preview-cosmetics', '6');
  expect(Number(await preview.getAttribute('data-preview-meshes'))).toBeGreaterThan(initialMeshCount);
  await page.screenshot({ path: testInfo.outputPath('creator-3d-preview.png') });
  await testInfo.attach('creator-3d-preview', { path: testInfo.outputPath('creator-3d-preview.png'), contentType: 'image/png' });

  await page.getByTestId('confirm-character').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
  await expect(state(page)).toHaveAttribute('data-player-name', 'Acolyte Test');
  await expect(state(page)).toHaveAttribute('data-height-scale', '1.08');
  await expect(state(page)).toHaveAttribute('data-skin-color', '#112233');
  await expect(state(page)).toHaveAttribute('data-weapon-mesh', 'player-acolyte-staff');
  await expect(state(page)).toHaveAttribute('data-cosmetic-meshes', '6');
  await page.screenshot({ path: testInfo.outputPath('creator-3d-runtime.png') });
  await testInfo.attach('creator-3d-runtime', { path: testInfo.outputPath('creator-3d-runtime.png'), contentType: 'image/png' });

  await moveUntil(page, 'w', 'data-interaction-id', 'eira');
  await page.keyboard.press('e');
  await expect(page.getByTestId('game3d-dialogue-next')).toBeVisible();
  for (let index = 0; index < 3; index += 1) {
    await page.getByTestId('game3d-dialogue-next').click();
    await page.waitForTimeout(160);
  }
  await waitForEnemyDistance(page, 4.4);
  await page.keyboard.press('q');
  await expect.poll(() => numberAttribute(page, 'data-enemy-health')).toBe(46);
  await waitForEnemyDistance(page, 2.05);
  await page.keyboard.press('j');
  await expect.poll(() => numberAttribute(page, 'data-enemy-health')).toBe(32);

  await page.getByTestId('game3d-save').click();
  await expect(page.getByTestId('game3d-notice')).toContainText('Saved locally');
  await page.getByTestId('game3d-pause').click();
  await page.getByTestId('game3d-exit').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'title');
  await expect(page.getByTestId('game3d-continue')).toBeEnabled();
  await expect(page.locator('.game3d-save-summary')).toContainText('Acolyte Test');
  await page.getByTestId('game3d-continue').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
  await expect(state(page)).toHaveAttribute('data-player-name', 'Acolyte Test');
  await expect(state(page)).toHaveAttribute('data-height-scale', '1.08');
  await expect(state(page)).toHaveAttribute('data-skin-color', '#112233');
  await expect(state(page)).toHaveAttribute('data-weapon-mesh', 'player-acolyte-staff');
  await expect(state(page)).toHaveAttribute('data-cosmetic-meshes', '6');
  expect(errors).toEqual([]);
});

test('3D Orren choices, journal, and schema-2 migration persist through real reloads', async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const current = createInitialState3D();
  current.player.appearance.name = 'Orren Tester';
  current.settings.muted = true;
  const previousState: Record<string, unknown> = { ...current, world: { ...current.world } };
  delete previousState.npcs;
  delete previousState.journal;
  delete (previousState.world as Record<string, unknown>).orrenMet;
  delete (previousState.world as Record<string, unknown>).timeMinutes;

  await page.goto('/', { waitUntil: 'networkidle' });
  await seedSchema2Save(page, previousState);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('.game3d-save-summary')).toContainText('Orren Tester');
  await page.getByTestId('game3d-continue').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
  await expect(state(page)).toHaveAttribute('data-player-name', 'Orren Tester');
  await expect(state(page)).toHaveAttribute('data-muted', 'true');
  await expect(state(page)).toHaveAttribute('data-orren-met', 'false');
  await expect(state(page)).toHaveAttribute('data-journal-count', '0');
  expect((await storedEnvelope(page)).schemaVersion).toBe(2);
  expect(await numberAttribute(page, 'data-world-time')).toBeGreaterThanOrEqual(480);
  await page.getByTestId('game3d-mute').click();
  await expect(state(page)).toHaveAttribute('data-muted', 'false');

  await moveUntil(page, 'a', 'data-interaction-id', 'orren');
  await page.screenshot({ path: testInfo.outputPath('orren-gameplay.png') });
  await testInfo.attach('orren-gameplay', { path: testInfo.outputPath('orren-gameplay.png'), contentType: 'image/png' });
  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'intro');
  await expect(page.getByTestId('game3d-dialogue-choice-ask-beyond')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('orren-intro.png') });
  await page.getByTestId('game3d-dialogue-choice-ask-beyond').click();
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'beyond');
  await expect(state(page)).toHaveAttribute('data-orren-met', 'true');
  await expect(state(page)).toHaveAttribute('data-orren-trust', '2');
  await expect(state(page)).toHaveAttribute('data-journal-count', '1');
  await page.getByTestId('game3d-dialogue-next').click();
  await expect(state(page)).toHaveAttribute('data-mode', 'play');

  await page.getByTestId('game3d-journal').click();
  await expect(state(page)).toHaveAttribute('data-mode', 'paused');
  await expect(page.getByTestId('game3d-journal-entry-orren-expedition')).toContainText('Orren’s unfinished road');
  await page.screenshot({ path: testInfo.outputPath('orren-journal.png') });
  await testInfo.attach('orren-journal', { path: testInfo.outputPath('orren-journal.png'), contentType: 'image/png' });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Field journal' })).toHaveCount(0);
  await expect(state(page)).toHaveAttribute('data-mode', 'play');

  await page.getByTestId('game3d-save').click();
  await expect(page.getByTestId('game3d-notice')).toContainText('Saved locally');
  expect(await storedEnvelope(page)).toMatchObject({ schemaVersion: 4, state: { journal: ['orren-expedition'] } });
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByTestId('game3d-continue').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
  await expect(state(page)).toHaveAttribute('data-orren-trust', '2');
  await expect(state(page)).toHaveAttribute('data-journal-count', '1');
  await expect(state(page)).toHaveAttribute('data-interaction-id', 'orren');

  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'repeat');
  await page.getByTestId('game3d-dialogue-choice-ask-road').click();
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'road-response');
  await expect(state(page)).toHaveAttribute('data-orren-trust', '3');
  await page.getByTestId('game3d-dialogue-next').click();
  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'trusted');
  await expect(page.locator('.game3d-dialogue-panel')).toContainText('You listen before you leap');
  await page.getByTestId('game3d-dialogue-next').click();

  await page.getByTestId('game3d-save').click();
  await expect(page.getByTestId('game3d-notice')).toContainText('Saved locally');
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByTestId('game3d-continue').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
  await expect(state(page)).toHaveAttribute('data-orren-trust', '3');
  await expect(state(page)).toHaveAttribute('data-journal-count', '1');
  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'trusted');
  await page.getByTestId('game3d-dialogue-next').click();
  await page.getByTestId('game3d-journal').click();
  await expect(page.getByTestId('game3d-journal-entry-orren-expedition')).toHaveCount(1);
  await page.getByTestId('game3d-journal-close').click();
  await expect(state(page)).toHaveAttribute('data-mode', 'play');
  expect(errors).toEqual([]);
});

test('3D Kael and Mira interactions restore resources and persist without fake quests', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await startNew(page);

  // Walk to Kael behind the western workshop edge; every conversation advance is real input.
  await moveUntil(page, 'd', 'data-x', -5.4, 'lt');
  await moveUntil(page, 's', 'data-interaction-id', 'kael');
  await expect(page.getByTestId('game3d-interact')).toContainText('Speak with Kael');
  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'intro');
  for (const nodeId of ['eira-line', 'kael-nearly', 'eira-exploded', 'kael-punchline', 'offer']) {
    await page.getByTestId('game3d-dialogue-next').click();
    await expect(state(page)).toHaveAttribute('data-dialogue-node', nodeId);
    await expect(state(page)).toHaveAttribute('data-quest', 'meet-eira');
  }
  await expect(page.getByTestId('game3d-dialogue-choice-accept-kael')).toHaveCount(0);
  await expect(page.getByTestId('game3d-dialogue-choice-decline-kael')).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('kael-offer.png') });
  await testInfo.attach('kael-offer', { path: testInfo.outputPath('kael-offer.png'), contentType: 'image/png' });
  await page.getByTestId('game3d-dialogue-choice-decline-kael').click();
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'declined');
  await expect(state(page)).toHaveAttribute('data-kael-met', 'true');
  await expect(state(page)).toHaveAttribute('data-quest', 'meet-eira');
  await page.getByTestId('game3d-dialogue-next').click();
  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'repeat');
  await expect(page.getByTestId('game3d-dialogue-choice-accept-kael')).toHaveCount(0);
  await page.getByTestId('game3d-dialogue-next').click();

  // Return to the path, cross to Mira, then spend resources through Pulse and a real attack.
  await moveUntil(page, 'w', 'data-z', 10.2, 'lt');
  await moveUntil(page, 'a', 'data-x', 7.4, 'gt');
  await moveUntil(page, 'w', 'data-interaction-id', 'mira');
  await expect(page.getByTestId('game3d-interact')).toContainText('Speak with Mira');
  await page.keyboard.press('q');
  await expect.poll(() => numberAttribute(page, 'data-pulse-cooldown')).toBeGreaterThan(0);
  await page.keyboard.press('j');
  await expect.poll(() => numberAttribute(page, 'data-attack-cooldown')).toBeGreaterThan(0);
  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'intro');
  await page.getByTestId('game3d-dialogue-next').click();
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'offer');
  await expect(page.getByTestId('game3d-dialogue-choice-help-mira')).toHaveCount(0);
  expect(await numberAttribute(page, 'data-focus')).toBeLessThan(100);
  expect(await numberAttribute(page, 'data-stamina')).toBeLessThan(100);
  await page.screenshot({ path: testInfo.outputPath('mira-offer.png') });
  await testInfo.attach('mira-offer', { path: testInfo.outputPath('mira-offer.png'), contentType: 'image/png' });

  await page.getByTestId('game3d-dialogue-choice-ask-veyra').click();
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'lore');
  await expect(state(page)).toHaveAttribute('data-mira-respect', '1');
  await expect(state(page)).toHaveAttribute('data-journal-count', '1');
  await page.getByTestId('game3d-dialogue-next').click();
  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'offer');
  await expect(page.getByTestId('game3d-dialogue-choice-ask-veyra')).toHaveCount(0);
  const worldTimeBeforeRest = await numberAttribute(page, 'data-world-time');
  await page.getByTestId('game3d-dialogue-choice-rest').click();
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'rested');
  expect(await numberAttribute(page, 'data-world-time')).toBeCloseTo(worldTimeBeforeRest + 30, 5);
  await expect(state(page)).toHaveAttribute('data-health', '100');
  await expect(state(page)).toHaveAttribute('data-focus', '100');
  await expect(state(page)).toHaveAttribute('data-stamina', '100');
  await expect(page.getByTestId('game3d-notice')).toContainText('Rested');
  await page.getByTestId('game3d-dialogue-next').click();
  await expect(state(page)).toHaveAttribute('data-quest', 'meet-eira');

  await page.getByTestId('game3d-save').click();
  await expect(page.getByTestId('game3d-notice')).toContainText('Saved locally');
  const stored = await storedEnvelope(page);
  expect(stored).toMatchObject({
    schemaVersion: 4,
    state: {
      journal: ['mira-veyra-cost'],
      npcs: {
        kael: { memories: [] },
        mira: { respect: 1, memories: ['mira-veyra-cost'] },
      },
    },
  });
  expect(stored.state.world?.timeMinutes).toBeGreaterThanOrEqual(worldTimeBeforeRest + 30);
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByTestId('game3d-continue').click();
  await expect(state(page)).toHaveAttribute('data-phase', 'ready', { timeout: 90_000 });
  await expect(state(page)).toHaveAttribute('data-kael-met', 'true');
  await expect(state(page)).toHaveAttribute('data-mira-met', 'true');
  await expect(state(page)).toHaveAttribute('data-mira-respect', '1');
  await expect(state(page)).toHaveAttribute('data-journal-count', '1');
  expect(await numberAttribute(page, 'data-world-time')).toBeGreaterThanOrEqual(worldTimeBeforeRest + 30);
  await expect(state(page)).toHaveAttribute('data-quest', 'meet-eira');
  await expect(state(page)).toHaveAttribute('data-interaction-id', 'mira');
  await page.keyboard.press('e');
  await expect(state(page)).toHaveAttribute('data-dialogue-node', 'offer');
  await expect(page.getByTestId('game3d-dialogue-choice-ask-veyra')).toHaveCount(0);
  await expect(page.getByTestId('game3d-dialogue-choice-help-mira')).toHaveCount(0);
  await page.getByTestId('game3d-dialogue-leave').click();
  await page.getByTestId('game3d-journal').click();
  await expect(page.getByTestId('game3d-journal-entry-mira-veyra-cost')).toContainText('The cost of power');
  await page.screenshot({ path: testInfo.outputPath('mira-journal-reload.png') });
  await page.getByTestId('game3d-journal-close').click();
  expect(errors).toEqual([]);
});

test('3D quest gates and telegraphed block/dodge use real combat state', async ({ page }) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await startNew(page);

  // Walk past Eira without accepting the quest. Neither Pulse nor a blade hit may defeat her enemy early.
  await moveUntil(page, 'w', 'data-z', 2.8);
  await page.keyboard.press('q');
  await page.waitForTimeout(250);
  await expect(state(page)).toHaveAttribute('data-enemy-health', '72');
  await page.keyboard.down('w');
  try {
    await waitForEnemyDistance(page, 1.95);
  } finally {
    await page.keyboard.up('w');
  }
  await page.keyboard.press('j');
  await page.waitForTimeout(650);
  await expect(state(page)).toHaveAttribute('data-enemy-health', '72');
  await expect(state(page)).toHaveAttribute('data-quest', 'meet-eira');

  await moveUntil(page, 's', 'data-interaction-id', 'eira');
  await page.keyboard.press('e');
  await expect(page.getByTestId('game3d-dialogue-next')).toBeVisible();
  for (let index = 0; index < 3; index += 1) {
    await page.getByTestId('game3d-dialogue-next').click();
    await page.waitForTimeout(160);
  }
  await expect(state(page)).toHaveAttribute('data-quest', 'defeat-briar');

  const healthBeforeBlock = await numberAttribute(page, 'data-health');
  await page.keyboard.down('b');
  try {
    await expect(page.getByTestId('game3d-telegraph')).toBeVisible({ timeout: 15_000 });
    await expect(page.getByTestId('game3d-notice')).toContainText('Blocked', { timeout: 10_000 });
  } finally {
    await page.keyboard.up('b');
  }
  await expect(state(page)).toHaveAttribute('data-health', String(healthBeforeBlock - 4));
  await expect.poll(() => numberAttribute(page, 'data-stamina')).toBeGreaterThan(35);

  const healthBeforeDodge = await numberAttribute(page, 'data-health');
  await page.waitForFunction(() => {
    const element = document.querySelector('[data-testid="game3d-state"]');
    const windup = Number(element?.getAttribute('data-enemy-windup'));
    return windup > 0.12 && windup < 0.32;
  }, null, { timeout: 12_000, polling: 16 });
  await page.keyboard.press('Shift');
  await page.waitForTimeout(750);
  expect(await numberAttribute(page, 'data-health')).toBe(healthBeforeDodge);
  expect(errors).toEqual([]);
});

test('3D cinematic seeks deterministically, captures real PNGs, and restores gameplay collision', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await startNew(page);
  await page.getByTestId('game3d-cinematic').click();
  await expect(state(page)).toHaveAttribute('data-mode', 'cinematic-paused');

  await seekCinematic(page, 2.4);
  const first = await capturePng(page, testInfo.outputPath('cinematic-2.4-first.png'));
  await seekCinematic(page, 8);
  await expect(state(page)).toHaveAttribute('data-gate-collision', 'false');
  const ending = await capturePng(page, testInfo.outputPath('cinematic-8.png'));
  await seekCinematic(page, 2.4);
  await expect(state(page)).toHaveAttribute('data-gate-collision', 'true');
  const second = await capturePng(page, testInfo.outputPath('cinematic-2.4-second.png'));
  expect(second.equals(first), 'identical shot time must produce identical rendered PNG bytes').toBe(true);
  await seekCinematic(page, 5.8);
  const middle = await capturePng(page, testInfo.outputPath('cinematic-5.8.png'));

  await testInfo.attach('cinematic-2.4-first', { path: testInfo.outputPath('cinematic-2.4-first.png'), contentType: 'image/png' });
  await testInfo.attach('cinematic-5.8', { path: testInfo.outputPath('cinematic-5.8.png'), contentType: 'image/png' });
  await testInfo.attach('cinematic-8', { path: testInfo.outputPath('cinematic-8.png'), contentType: 'image/png' });
  await testInfo.attach('deterministic-capture-sizes', { body: `2.4s: ${first.length}/${second.length} bytes; 5.8s: ${middle.length}; 8s: ${ending.length}. First and second 2.4s captures are byte-identical.` });

  await page.getByTestId('game3d-cinematic-exit').click();
  await expect(state(page)).toHaveAttribute('data-mode', 'play');
  await expect(state(page)).toHaveAttribute('data-gate-collision', 'true');
  expect(await numberAttribute(page, 'data-z')).toBeCloseTo(10, 3);
  expect(await numberAttribute(page, 'data-enemy-z')).toBeCloseTo(-1.5, 3);
  await moveUntil(page, 'w', 'data-interaction-id', 'eira');
  await expect(page.getByTestId('game3d-interact')).toContainText('Speak with Eira');
  expect(errors).toEqual([]);
});

test.describe('3D touch layout and input', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });

  test('touch controls drive gameplay and the small-screen UI stays inside the viewport', async ({ page, context }, testInfo) => {
    test.setTimeout(120_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await startNew(page, true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByTestId('touch3d-forward')).toBeVisible();
    await expect(page.locator('.game3d-dpad-icon-up')).toBeVisible();
    const cdp = await context.newCDPSession(page);

    await touchHoldUntil(page, cdp, 'touch3d-left', 'data-interaction-id', 'orren');
    await page.getByTestId('touch3d-interact').tap();
    await expect(state(page)).toHaveAttribute('data-dialogue-node', 'intro');
    await expect(page.getByTestId('game3d-dialogue-choice-ask-beyond')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath('mobile-orren-choice.png') });
    await page.getByTestId('game3d-dialogue-choice-ask-beyond').tap();
    await expect(state(page)).toHaveAttribute('data-dialogue-node', 'beyond');
    await page.getByTestId('game3d-dialogue-next').tap();
    await page.getByTestId('game3d-journal').tap();
    await expect(page.getByTestId('game3d-journal-entry-orren-expedition')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath('mobile-orren-journal.png') });
    await page.getByTestId('game3d-journal-close').tap();
    await expect(state(page)).toHaveAttribute('data-mode', 'play');
    await touchHoldUntil(page, cdp, 'touch3d-right', 'data-x', 0.2);

    await touchHoldUntil(page, cdp, 'touch3d-forward', 'data-interaction-id', 'eira');
    await expect(state(page)).toHaveAttribute('data-audio-state', 'running');
    await expect(state(page)).toHaveAttribute('data-audio-ambient', 'true');
    await expect(page.getByTestId('game3d-interact')).toContainText('Speak with Eira');
    await page.getByTestId('touch3d-interact').tap();
    await expect(page.getByTestId('game3d-dialogue-next')).toBeVisible();
    for (let index = 0; index < 3; index += 1) {
      await page.getByTestId('game3d-dialogue-next').tap();
      await page.waitForTimeout(160);
    }
    await expect(state(page)).toHaveAttribute('data-quest', 'defeat-briar');

    await page.getByTestId('touch3d-jump').tap();
    await expect(state(page)).toHaveAttribute('data-grounded', 'false');
    expect(await numberAttribute(page, 'data-y')).toBeGreaterThan(0.9);
    await page.getByTestId('touch3d-pulse').tap();
    await expect.poll(() => numberAttribute(page, 'data-focus')).toBeLessThan(100);
    await expect.poll(() => numberAttribute(page, 'data-pulse-cooldown')).toBeGreaterThan(0);
    await page.getByTestId('touch3d-pulse').tap();
    await expect(page.getByTestId('game3d-notice')).toContainText('recharging');
    const promptBox = await page.getByTestId('game3d-interact').boundingBox();
    const noticeBox = await page.getByTestId('game3d-notice').boundingBox();
    if (!promptBox || !noticeBox) throw new Error('Prompt and notice must both have layout boxes.');
    expect(noticeBox.y + noticeBox.height <= promptBox.y || promptBox.y + promptBox.height <= noticeBox.y, 'mobile notice and interaction prompt must not overlap').toBe(true);
    await page.waitForFunction(() => document.querySelector('[data-testid="game3d-state"]')?.getAttribute('data-grounded') === 'true', null, { timeout: 8_000 });
    await page.getByTestId('touch3d-attack').tap();
    await expect.poll(() => numberAttribute(page, 'data-attack-cooldown')).toBeGreaterThan(0);

    const beforeDrag = await state(page).evaluate((element) => ({ ...element.dataset }));
    const canvas = await page.getByTestId('game3d-canvas').boundingBox();
    if (!canvas) throw new Error('Canvas has no layout box.');
    const x = canvas.x + canvas.width * 0.5;
    const y = canvas.y + canvas.height * 0.35;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 2 }] });
    for (let step = 1; step <= 5; step += 1) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + step * 16, y, id: 2 }] });
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(350);
    const afterDrag = await state(page).evaluate((element) => ({ ...element.dataset }));
    expect(Math.abs(Number(afterDrag.cameraX) - Number(beforeDrag.cameraX)) + Math.abs(Number(afterDrag.cameraZ) - Number(beforeDrag.cameraZ))).toBeGreaterThan(0.1);

    await page.getByTestId('game3d-pause').tap();
    await expect(state(page)).toHaveAttribute('data-mode', 'paused');
    const initialQuality = await state(page).getAttribute('data-quality');
    await page.getByTestId('game3d-quality').tap();
    await expect(state(page)).not.toHaveAttribute('data-quality', initialQuality ?? '');
    await page.getByTestId('game3d-quality').tap();
    await expect(state(page)).toHaveAttribute('data-quality', initialQuality ?? '');
    const initialMuted = await state(page).getAttribute('data-muted');
    await page.getByTestId('game3d-pause-mute').tap();
    await expect(state(page)).not.toHaveAttribute('data-muted', initialMuted ?? '');
    await page.getByTestId('game3d-pause-mute').tap();
    await expect(state(page)).toHaveAttribute('data-muted', initialMuted ?? '');
    await page.getByTestId('game3d-resume').tap();
    await expect(state(page)).toHaveAttribute('data-mode', 'play');
    await page.screenshot({ path: testInfo.outputPath('mobile-touch.png') });
    await testInfo.attach('mobile-touch', { path: testInfo.outputPath('mobile-touch.png'), contentType: 'image/png' });
    expect(errors).toEqual([]);
  });
});
