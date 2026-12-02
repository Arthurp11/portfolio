import { test, expect, presetProvider } from './fixtures';

test('home loads with title and no console errors', async ({ page, errors }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/Arthur/);
  await expect(page.locator('html')).toHaveAttribute('data-provider', 'aws');
  await page.waitForLoadState('networkidle');
  expect(errors).toEqual([]);
});

for (const svc of ['iam', 'lambda', 's3', 'cloudwatch', 'sns', 'billing', 'architecture']) {
  test(`service route /services/${svc} renders without errors`, async ({ page, errors }) => {
    await page.goto(`/services/${svc}`);
    await expect(page.locator('main, [role=main]').first()).toBeVisible();
    await expect(page.locator('main, [role=main]').first()).not.toBeEmpty();
    await page.waitForLoadState('networkidle');
    expect(errors).toEqual([]);
  });
}

test.describe('provider switching', () => {
  for (const p of ['azure', 'gcp']) {
    test(`preset ${p} preference applies`, async ({ page, errors }) => {
      await presetProvider(page, p);
      await page.goto('/services/lambda');
      await expect(page.locator('html')).toHaveAttribute('data-provider', p);
      await expect(page.locator('main, [role=main]').first()).not.toBeEmpty();
      expect(errors).toEqual([]);
    });
  }

  test('switch via command palette actions', async ({ page, errors }) => {
    await page.goto('/');
    for (const [label, p] of [['Switch to Azure|Mudar para Azure', 'azure'], ['Switch to Google Cloud|Mudar para Google Cloud', 'gcp'], ['Switch to AWS|Mudar para AWS', 'aws']]) {
      await page.keyboard.press('Control+K');
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('combobox').fill('> ' + (p === 'gcp' ? 'google' : p));
      await dialog.getByRole('option', { name: new RegExp(label) }).first().click();
      await expect(page.locator('html')).toHaveAttribute('data-provider', p);
      await expect(page.locator('main, [role=main]').first()).not.toBeEmpty();
    }
    expect(errors).toEqual([]);
  });
});

test('Ctrl+K opens command palette, search works, Escape closes', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await page.keyboard.press('Control+K');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('combobox').fill('nest');
  await expect(dialog.getByRole('option').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test.describe('CloudShell', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByTitle(/CloudShell/).first().click();
    await expect(page.getByRole('region', { name: /CloudShell/i })).toBeVisible();
  });

  test('help lists commands', async ({ page }) => {
    const input = page.locator('#cs-cmd-input');
    await input.fill('help');
    await input.press('Enter');
    await expect(page.getByRole('log')).toContainText(/whoami/);
  });

  test('sudo hire arthur shows the email', async ({ page }) => {
    const input = page.locator('#cs-cmd-input');
    await input.fill('sudo hire arthur');
    await input.press('Enter');
    await expect(page.getByRole('log')).toContainText('arthurp1190@gmail.com', { timeout: 15000 });
  });
});
