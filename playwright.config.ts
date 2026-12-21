import { defineConfig, devices, type Project } from '@playwright/test';
import 'dotenv/config';

const username = process.env.LT_USERNAME;
const accessKey = process.env.LT_ACCESS_KEY;

function testMuEndpoint(platform: string, name: string): string | undefined {
  if (!username || !accessKey) return undefined;

  const capabilities = {
    browserName: 'Chrome',
    browserVersion: 'latest',
    'LT:Options': {
      platform,
      build: process.env.HYPEREXECUTE_BUILD_ID ?? 'Playwright 102',
      name,
      user: username,
      accessKey,
      network: true,
      video: true,
      console: true,
      screenshot: true,
      visual: true,
    },
  };

  return `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(capabilities))}`;
}

const projects: Project[] = [
  {
    name: 'chromium',
    use: {
      ...devices['Desktop Chrome'],
      browserName: 'chromium' as const,
      headless: true,
      video: 'off',
    },
  },
];

const cloudProjects = [
  { suffix: 'scenario-1', grep: /Scenario 1/, label: 'Scenario 1 - Simple Form' },
  { suffix: 'scenario-2', grep: /Scenario 2/, label: 'Scenario 2 - Slider Drag' },
  { suffix: 'scenario-3', grep: /Scenario 3/, label: 'Scenario 3 - Input Form' },
];

const targetOs = process.env.HYPEREXECUTE_TARGET_OS;

if (!targetOs || targetOs === 'win') {
  for (const cloudProject of cloudProjects) {
    const endpoint = testMuEndpoint(
      'Windows 10',
      `Windows 10 - Chrome latest - ${cloudProject.label}`,
    );
    if (endpoint) {
      projects.push({
        name: `windows-${cloudProject.suffix}`,
        grep: cloudProject.grep,
        use: {
          browserName: 'chromium',
          headless: true,
          video: 'off',
          connectOptions: { wsEndpoint: endpoint },
        },
      });
    }
  }
}

if (!targetOs || targetOs === 'linux') {
  for (const cloudProject of cloudProjects) {
    const endpoint = testMuEndpoint(
      'Linux',
      `Linux - Chrome latest - ${cloudProject.label}`,
    );
    if (endpoint) {
      projects.push({
        name: `linux-${cloudProject.suffix}`,
        grep: cloudProject.grep,
        use: {
          browserName: 'chromium',
          headless: true,
          video: 'off',
          connectOptions: { wsEndpoint: endpoint },
        },
      });
    }
  }
}

export default defineConfig({
  testDir: './tests',
  timeout: 180_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI || process.env.HYPEREXECUTE_BUILD_ID ? 2 : 0,
  workers: 1,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/results.xml' }],
  ],
  use: {
    baseURL: 'https://www.testmuai.com/selenium-playground/',
    trace: 'retain-on-failure',
    screenshot: 'on',
    video: 'on',
  },
  projects,
});
