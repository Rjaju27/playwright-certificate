# Playwright 102 Assignment

Playwright + TypeScript implementation of the three TestMu AI Selenium Playground scenarios.

## Scenarios

1. Simple Form Demo: enter a message and verify it in the right-hand panel.
2. Drag & Drop Sliders: set "Default value 15" to `95`.
3. Input Form Submit: verify native required-field validation, complete the form, select `United States`, and verify the success message.

## Local setup

```bash
npm ci
npx playwright install chromium
npm run test:local
npm run test:report
```

## TestMu AI cloud setup

Set credentials as environment variables:

```bash
cp .env.example .env
```

Edit `.env` and keep real credentials there:

```dotenv
LT_USERNAME=your-username
LT_ACCESS_KEY=your-access-key
TEST_MESSAGE=Welcome to TestMu AI
```

Run the Windows and Linux Chrome configurations:

```bash
npm run test:cloud
```

The Playwright configuration enables traces, screenshots, video, network logs, and console logs in the TestMu AI CDP capabilities.

## HyperExecute

Configure `LT_USERNAME`, `LT_ACCESS_KEY`, and `HYPEREXECUTE_CLI_TOKEN` as private CI or HyperExecute secrets.
The supplied `hyperexecute.yaml` includes dependency pre-steps, npm caching, secret management, environment injection, artifact collection, and parallel execution on Windows 10 and Linux Chrome projects.
