import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function startNew(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: 'New prototype journey' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');
}

async function xPosition(page: Page): Promise<number> {
  return Number(await page.getByTestId('player-position').getAttribute('data-x'));
}

async function saveAndExit(page: Page): Promise<void> {
  await page.getByTestId('save-local').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  await page.getByRole('button', { name: 'Exit to menu' }).click();
  await expect(page.getByTestId('save-autosave')).toBeVisible();
}

test('A1 saves and reloads real player state, then recovers a previous known-good save', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await startNew(page);

  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(450);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(150);
  const firstX = await xPosition(page);
  await saveAndExit(page);

  // Load the first save, move to a distinct position, and create a second current envelope.
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');
  await page.waitForTimeout(150);
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(150);
  const secondX = await xPosition(page);
  expect(secondX).toBeGreaterThan(firstX + 40);
  await saveAndExit(page);

  // A full document reload must not erase IndexedDB or the menu's save metadata.
  await page.reload();
  await expect(page.getByTestId('save-autosave')).toBeVisible();
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Load' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');
  await page.waitForTimeout(150);
  expect(await xPosition(page)).toBe(secondX);
  await page.getByRole('button', { name: 'Exit to menu' }).click();
  await expect(page.getByTestId('save-autosave')).toBeVisible();

  // Damage only the current envelope. The previous envelope must remain loadable.
  await page.evaluate(async () => {
    const request = <T,>(req: IDBRequest<T>): Promise<T> => new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const db = await request(indexedDB.open('stickverse-local-saves', 1));
    const tx = db.transaction('slots', 'readwrite');
    const store = tx.objectStore('slots');
    const record = await request(store.get('autosave')) as {
      envelope: { state: { player: unknown } };
    };
    record.envelope.state.player = null;
    store.put(record);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  });

  await page.reload();
  await expect(page.getByTestId('save-autosave')).toHaveAttribute('data-valid', 'false');
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Recover' }).click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready');
  await expect(page.getByTestId('game-session-message')).toContainText('previous known-good save was recovered');
  await page.waitForTimeout(150);
  expect(await xPosition(page)).toBe(firstX);
  expect(pageErrors).toEqual([]);
});

test('A1 confirms destructive save deletion', async ({ page }) => {
  await startNew(page);
  await saveAndExit(page);
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('save-autosave').getByRole('button', { name: 'Delete' }).click();
  await expect(page.getByTestId('save-autosave')).toHaveCount(0);
  await expect(page.getByTestId('session-message')).toHaveText('Local save deleted.');
});
