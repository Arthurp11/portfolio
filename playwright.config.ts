import { defineConfig, devices } from '@playwright/test';

const executablePath =
  process.env['PW_CHROMIUM_PATH'] ?? '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';
const launchOptions = { executablePath };

export default defineConfig({
  testDir: './e2e',
  outputDir: 'test-results',
  timeout: 45000,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://localhost:4300', trace: 'retain-on-failure' },
  webServer: {
    command: 'npx ng serve --port 4300',
    url: 'http://localhost:4300',
    reuseExistingServer: true,
    timeout: 180000,
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: /mobile\.spec\.ts/,
      use: { viewport: { width: 1280, height: 800 }, launchOptions },
    },
    {
      name: 'mobile',
      testMatch: /mobile\.spec\.ts/,
      use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium', launchOptions },
    },
  ],
});
