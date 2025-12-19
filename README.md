# playwright_demo_shop_tests

# E2E Test Suite for Tricentis Demo Shop

Quick setup for running Playwright tests against the demo e-commerce site.

## Prerequisites

- Node.js 18 or higher
- npm (comes with Node)

## Installation

```bash
npm install
```

## Running Tests

```bash
npm test
```

This installs browsers (first run only) and runs the full suite in headless mode.

**Debug mode** (watch tests run):

```bash
npm run test:sequential
```

**Interactive UI** (Playwright inspector):

```bash
npm run test:ui
```

## How It Works

Tests run against `https://demowebshop.tricentis.com/`. Before the suite starts, `global-setup.ts` creates a test user and saves the logged-in session to `playwright/.auth/user.json` — this way we don't have to register/login in every test.

To use a different password, set `TEST_PASSWORD` in your environment:

```bash
export TEST_PASSWORD='YourSecurePassword123!'
npm test
```
