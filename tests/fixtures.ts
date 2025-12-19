import { test as base, expect, Page, BrowserContext } from '@playwright/test';

const STORAGE_STATE_PATH = 'playwright/.auth/user.json';

type Fixtures = {
    guestPage: Page;
    memberPage: Page;
    memberContext: BrowserContext;
};

export const test = base.extend<Fixtures>({
    guestPage: async ({ browser, baseURL }, use) => {
        const context = await browser.newContext({ baseURL });
        const page = await context.newPage();
        try {
            await use(page);
        } finally {
            await context.close();
        }
    },
    memberContext: async ({ browser, baseURL }, use) => {
        const context = await browser.newContext({
            baseURL,
            storageState: STORAGE_STATE_PATH,
        });
        try {
            await use(context);
        } finally {
            await context.close();
        }
    },
    memberPage: async ({ memberContext }, use) => {
        const page = await memberContext.newPage();
        try {
            await use(page);
        } finally {
            await page.close();
        }
    },
});

export { expect };
