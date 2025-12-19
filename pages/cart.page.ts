import { Page, Locator, expect } from '@playwright/test';
import { HeaderComponent } from '../components/header.component';
import { parseCurrency } from '../utils/price';

export class CartPage {
    readonly page: Page;
    readonly header: HeaderComponent;

    readonly cartTable: Locator;
    readonly cartItems: Locator;
    readonly removeCheckboxes: Locator;
    readonly quantityInputs: Locator;
    readonly updateCartButton: Locator;
    readonly totalPrice: Locator;
    readonly emptyCartMessage: Locator;

    readonly discountCodeInput: Locator;
    readonly applyCouponButton: Locator;
    readonly couponMessage: Locator;

    constructor(page: Page) {
        this.page = page;
        this.header = new HeaderComponent(page);

        this.cartTable = page.locator('.cart');
        this.cartItems = page.locator('.cart-item-row');
        this.removeCheckboxes = page.locator('input[name="removefromcart"]');
        this.quantityInputs = page.locator('.qty-input');
        this.updateCartButton = page.locator('input[name="updatecart"]');
        this.totalPrice = page.locator('.cart-total-right').last();
        this.emptyCartMessage = page.locator('.order-summary-content');

        this.discountCodeInput = page.locator('input[name="discountcouponcode"]');
        this.applyCouponButton = page.locator('input[name="applydiscountcouponcode"]');
        this.couponMessage = page.locator('.message-error, .message-success, .message');
    }

    async goto() {
        await this.page.goto('/cart');
    }

    async getItemCount(): Promise<number> {
        return await this.cartItems.count();
    }

    async getProductName(index: number = 0): Promise<string> {
        return (await this.cartItems.nth(index).locator('.product-name').textContent()) || '';
    }

    async getProductPrice(index: number = 0): Promise<number> {
        const priceText =
            (await this.cartItems.nth(index).locator('.product-unit-price').textContent()) || '0';
        const parsed = parseCurrency(priceText);
        return parsed ?? 0;
    }

    async getQuantity(index: number = 0): Promise<number> {
        const value = await this.quantityInputs.nth(index).inputValue();
        return parseInt(value);
    }

    async updateQuantity(index: number, quantity: number) {
        await this.quantityInputs.nth(index).fill(quantity.toString());
        await this.updateCartButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async removeItem(index: number) {
        await this.removeCheckboxes.nth(index).check();
        await this.updateCartButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async clearCart() {
        await this.goto();
        const itemCount = await this.getItemCount();

        if (itemCount === 0) {
            return;
        }

        const checkboxes = await this.removeCheckboxes.all();
        for (const checkbox of checkboxes) {
            await checkbox.check();
        }

        await this.updateCartButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async getTotalPrice(): Promise<number> {
        const values = await this.page.locator('.cart-total-right').allTextContents();
        for (const value of values) {
            const parsed = parseCurrency(value);
            if (parsed !== null) {
                return parsed;
            }
        }
        return 0;
    }

    async applyCoupon(code: string) {
        await this.discountCodeInput.fill(code);
        await this.applyCouponButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async getCouponMessage(): Promise<string> {
        try {
            await this.couponMessage.first().waitFor({ state: 'visible', timeout: 3000 });
            return (await this.couponMessage.first().textContent()) || '';
        } catch {
            return '';
        }
    }

    async couponStatus(): Promise<'success' | 'error' | 'unknown'> {
        try {
            const message = this.couponMessage.first();
            await message.waitFor({ state: 'visible', timeout: 3000 });
            const classes = (await message.getAttribute('class')) || '';
            if (classes.includes('message-success')) {
                return 'success';
            }
            if (classes.includes('message-error')) {
                return 'error';
            }
            return 'unknown';
        } catch {
            return 'unknown';
        }
    }

    async assertCartEmpty() {
        await expect(this.emptyCartMessage).toContainText('Your Shopping Cart is empty!');
    }
}
