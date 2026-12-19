import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function moveTo(page: Page, targetX: number): Promise<void> {
  await page.keyboard.down('ArrowRight');
  await page.waitForFunction((targetX) => Number(document.querySelector('[data-testid="player-position"]')?.getAttribute('data-x')) >= targetX, targetX, { timeout: 15_000 });
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(120);
}

async function closeDialogue(page: Page): Promise<void> {
  const continueButton = page.getByTestId('dialogue-continue');
  if (await continueButton.count()) await continueButton.click();
  await expect(page.getByTestId('dialogue-panel')).toHaveCount(0);
}

test('Kael, Mira and Orren expose real branching dialogue and persistent effects', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'New journey', exact: true }).click();
  await page.getByTestId('character-name').fill('Cast Tester');
  await page.getByTestId('confirm-character').click();
  await expect(page.getByTestId('runtime-status')).toHaveAttribute('data-status', 'ready', { timeout: 20_000 });
  await page.waitForFunction(() => document.querySelector('[data-testid="player-position"]')?.getAttribute('data-grounded') === 'true');

  await moveTo(page, 1110);
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:kael');
  await page.getByTestId('interact-button').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('If it has gears');
  for (let index = 0; index < 5; index += 1) await page.getByTestId('dialogue-continue').click();
  await page.getByTestId('dialogue-choice-decline-kael').click();
  await closeDialogue(page);

  await moveTo(page, 1370);
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:mira');
  await page.getByTestId('interact-button').click();
  await page.getByTestId('dialogue-continue').click();
  await page.getByTestId('dialogue-choice-ask-veyra').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('energy returns too quickly');
  await closeDialogue(page);
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('menu-journal')).toContainText('The cost of power');
  await page.getByRole('button', { name: 'Back to journey' }).click();

  await moveTo(page, 1640);
  await expect(page.getByTestId('interact-button')).toHaveAttribute('data-interaction-id', 'npc:orren');
  await page.getByTestId('interact-button').click();
  await page.getByTestId('dialogue-choice-ask-beyond').click();
  await expect(page.getByTestId('dialogue-panel')).toContainText('A road that looked shorter');
  await closeDialogue(page);
  await page.getByRole('button', { name: 'Journal', exact: true }).click();
  await expect(page.getByTestId('menu-journal')).toContainText('Orren’s unfinished road');
  await expect(page.getByTestId('menu-journal')).toContainText('Trust 2');
  await page.getByRole('button', { name: 'Back to journey' }).click();
  await page.getByTestId('save-local').click();
  await expect(page.getByTestId('game-session-message')).toHaveText('Journey saved in this browser.');
  expect(errors).toEqual([]);
});
