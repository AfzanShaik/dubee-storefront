import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4180'
const executablePath = process.env.DUBEE_BROWSER_EXECUTABLE

export default defineConfig({
  testDir: './tests',
  reporter: 'list',
  use: {
    baseURL,
    browserName: 'chromium',
    viewport: { width: 1440, height: 980 },
    launchOptions: { executablePath, chromiumSandbox: true },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4180 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
