import { Page, Locator, expect } from '@playwright/test';
import { HeaderComponent } from '../components/header.component';
import { parseCurrency } from '../utils/price';

export class ProductDetailPage {
    readonly page: Page;
    readonly header: HeaderComponent;

    readonly productName: Locator;
    readonly productPrice: Locator;
    readonly addToCartButton: Locator;
    readonly quantityInput: Locator;
    readonly successNotification: Locator;

    constructor(page: Page) {
        this.page = page;
        this.header = new HeaderComponent(page);

        this.productName = page.locator('.product-name h1');
        this.productPrice = page
            .locator('.product-price .price-value-22, .product-price span[itemprop="price"]')
            .first();
        this.addToCartButton = page.locator('input[value="Add to cart"]').first();
        this.quantityInput = page.locator('.qty-input');
        this.successNotification = page.locator('#bar-notification');
    }

    async getProductName(): Promise<string> {
        const name = await this.productName.textContent();
        return name?.trim() || '';
    }

    async getProductPrice(): Promise<number> {
        const priceText = (await this.productPrice.textContent()) || '0';
        const parsed = parseCurrency(priceText);
        return parsed ?? 0;
    }

    async addToCart(quantity: number = 1) {
        if (quantity > 1) {
            await this.quantityInput.fill(quantity.toString());
        }
        const initialBadge = await this.header.getCartItemCount();
        await this.addToCartButton.click();
        await expect.poll(async () => this.header.getCartItemCount()).not.toBe(initialBadge);
        await this.successNotification.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
    }
}
