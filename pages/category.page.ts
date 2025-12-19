import { Page, Locator, expect } from '@playwright/test';
import { HeaderComponent } from '../components/header.component';
import { parseCurrency } from '../utils/price';

export class CategoryPage {
    readonly page: Page;
    readonly header: HeaderComponent;

    readonly productItems: Locator;
    readonly firstProductLink: Locator;
    readonly pricesElements: Locator;

    constructor(page: Page) {
        this.page = page;
        this.header = new HeaderComponent(page);

        this.productItems = page.locator('.product-item');
        this.firstProductLink = page.locator('.product-item .details a').first();
        this.pricesElements = page.locator('.prices');
    }

    async goto(category: string) {
        await this.page.goto(`/${category}`);
        await this.page.waitForLoadState('networkidle');
    }

    async assertListLoaded() {
        await this.page.waitForSelector('.product-item', { state: 'visible', timeout: 10000 });
        await expect(this.productItems).not.toHaveCount(0);
    }

    async openFirstProduct() {
        await this.firstProductLink.click();
        await this.page.waitForLoadState('networkidle');
    }

    async productPrices() {
        const prices = await this.pricesElements.allTextContents();
        return prices
            .map((value) => parseCurrency(value))
            .filter((value): value is number => value !== null);
    }
}
