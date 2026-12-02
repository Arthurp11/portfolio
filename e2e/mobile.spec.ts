import { test, expect, presetProvider } from './fixtures';

const overflow = (page: import('@playwright/test').Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const provider of ['aws', 'azure', 'gcp']) {
  test(`no horizontal overflow on home (${provider})`, async ({ page }) => {
    await presetProvider(page, provider);
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-provider', provider);
    await page.waitForLoadState('networkidle');
    expect(await overflow(page)).toBeLessThanOrEqual(1);
  });
}
