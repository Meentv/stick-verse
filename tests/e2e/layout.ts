import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Small-screen status must consume layout space rather than cover the playable canvas. */
export async function expectMobileStatusAboveCanvas(page: Page): Promise<void> {
  const layout = await page.evaluate(() => {
    const canvasTop = document.querySelector('canvas')?.getBoundingClientRect().top ?? null;
    const statuses = Array.from(document.querySelectorAll<HTMLElement>(
      '.adventure-hud, .enemy-roster, .trial-panel, .adventure-notification',
    )).filter((element) => element.getClientRects().length > 0).map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        name: element.className,
        bottom: rect.bottom,
        position: getComputedStyle(element).position,
      };
    });
    return {
      viewport: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      canvasTop,
      statuses,
    };
  });

  if (layout.canvasTop === null) throw new Error('The playable canvas has no layout box.');
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewport);
  expect(layout.statuses.length).toBeGreaterThan(0);
  for (const status of layout.statuses) {
    expect(['relative', 'static'], `${status.name} must participate in normal flow`).toContain(status.position);
    expect(status.bottom, `${status.name} must not overlap the canvas`).toBeLessThanOrEqual(layout.canvasTop);
  }
}
