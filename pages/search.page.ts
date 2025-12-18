import { Page, Locator, expect } from '@playwright/test';
import { HeaderComponent } from '../components/header.component';
import { parseCurrency } from '../utils/price';

export class SearchPage {
    readonly page: Page;
    readonly header: HeaderComponent;

    readonly productItems: Locator;
    readonly productTitleLinks: Locator;
    readonly pricesElements: Locator;
    readonly noResultsMessage: Locator;

    readonly advancedSearchCheckbox: Locator;
    readonly priceFromInput: Locator;
    readonly priceToInput: Locator;
    readonly searchButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.header = new HeaderComponent(page);

        this.productItems = page.locator('.product-item');
        this.productTitleLinks = page.locator('.product-item .product-title a');
        this.pricesElements = page.locator('.prices');
        this.noResultsMessage = page.getByText(
            'No products were found that matched your criteria.'
        );

        this.advancedSearchCheckbox = page.getByRole('checkbox', { name: 'Advanced search' });
        this.priceFromInput = page.locator('#Pf');
        this.priceToInput = page.locator('#Pt');
        this.searchButton = page.getByRole('button', { name: 'Search' }).last();
    }

    async waitForResults(timeout = 8000): Promise<'products' | 'empty'> {
        try {
            await this.productItems.first().waitFor({ state: 'visible', timeout });
            return 'products';
        } catch (_error) {
            await this.noResultsMessage.waitFor({ state: 'visible', timeout: 3000 });
            return 'empty';
        }
    }

    async expectProducts() {
        const outcome = await this.waitForResults();
        expect(outcome).toBe('products');
    }

    async enableAdvancedSearch() {
        if (!(await this.advancedSearchCheckbox.isChecked())) {
            await this.advancedSearchCheckbox.check();
            await this.priceFromInput.waitFor({ state: 'visible', timeout: 3000 });
        }
        await expect(this.priceFromInput).toBeVisible();
    }

    async applyPriceRange(from?: number, to?: number) {
        await this.enableAdvancedSearch();

        if (from !== undefined) {
            await this.priceFromInput.fill(from.toString());
        }

        if (to !== undefined) {
            await this.priceToInput.fill(to.toString());
        }

        await this.searchButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async productPrices(): Promise<number[]> {
        const prices = await this.pricesElements.allTextContents();
        return prices
            .map((value) => parseCurrency(value))
            .filter((value): value is number => value !== null);
    }

    async productTitles(): Promise<string[]> {
        const titles = await this.productTitleLinks.allTextContents();
        return titles.map((title) => title.trim()).filter(Boolean);
    }

    async openFirstResult() {
        await this.productTitleLinks.first().click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async openProductByTitle(partialTitle: string) {
        await this.productTitleLinks.filter({ hasText: partialTitle }).first().click();
        await this.page.waitForLoadState('domcontentloaded');
    }
}
