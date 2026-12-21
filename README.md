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

Configure `LT_USERNAME` and `LT_ACCESS_KEY` as private GitHub or HyperExecute secrets.
The supplied `hyperexecute.yaml` includes dependency pre-steps and Chromium setup, npm and `node_modules` caching, secret management, environment injection, artifacts, and a runner that executes the `windows-chrome` and `linux-chrome` Playwright projects in parallel.
The GitHub Actions workflow launches two HyperExecute jobs in parallel: one for `win` and one for `linux`. Each job uses the same TestMu AI Chrome projects, targeting Windows 10 and Linux remotely.

## Submission checklist

- Push all source and configuration files to GitHub.
- Share the repository privately with `admin@testmuaicertifications.com`.
- Submit the GitHub repository URL.
- Submit the HyperExecute job ID and task/session IDs from the Windows and Linux runs.
- Keep real LambdaTest credentials only in `.env` or the secret stores; never commit `.env`.
