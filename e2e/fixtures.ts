import { test as base, expect, Page } from '@playwright/test';

export const PREFS_KEY = 'arthur_cloud_console_prefs_v1';

export const test = base.extend<{ errors: string[] }>({
  errors: async ({ page }, use) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    await use(errors);
  },
  page: async ({ page }, use) => {
    await page.addInitScript(() => localStorage.setItem('arthur_tour_done_v1', '1'));
    await use(page);
  },
});

export { expect };

/** Persist a provider preference before the app boots (first navigation only). */
export async function presetProvider(page: Page, provider: string) {
  await page.addInitScript(
    ([key, p]) => {
      if (!sessionStorage.getItem('__seeded')) {
        localStorage.setItem(key, JSON.stringify({ provider: p }));
        sessionStorage.setItem('__seeded', '1');
      }
    },
    [PREFS_KEY, provider],
  );
}
