import { mkdirSync } from 'fs';
import { chromium, FullConfig } from '@playwright/test';
import { HomePage } from './pages/home.page';
import { AuthPage } from './pages/auth.page';
import { testUser } from './test-data';

/**
 * Global setup - runs ONCE before all test files
 * Registers testUser so it can be used across all test files
 */
async function globalSetup(config: FullConfig) {
    const baseURL = config.projects[0]?.use?.baseURL || 'https://demowebshop.tricentis.com/';
    const storageStatePath = 'playwright/.auth/user.json';

    const browser = await chromium.launch();
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();

    const home = new HomePage(page);
    const auth = new AuthPage(page);

    try {
        await home.goto();
        await auth.openRegister();
        await auth.registerNewUser(testUser.email, testUser.password);
    } catch (_error) {
        await home.goto();
        await auth.openLogin();
        await auth.login(testUser.email, testUser.password);
    }

    mkdirSync('playwright/.auth', { recursive: true });
    await context.storageState({ path: storageStatePath });

    await browser.close();
}

export default globalSetup;
