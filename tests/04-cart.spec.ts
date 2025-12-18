import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { CategoryPage } from '../pages/category.page';
import { ProductDetailPage } from '../pages/product-detail.page';
import { CartPage } from '../pages/cart.page';

const DESKTOPS_CATEGORY = 'desktops';

async function addFirstDesktopToCart(page: Page) {
    const category = new CategoryPage(page);
    const productDetail = new ProductDetailPage(page);

    await category.goto(DESKTOPS_CATEGORY);
    await category.assertListLoaded();
    await category.openFirstProduct();
    const productName = await productDetail.getProductName();
    const productPrice = await productDetail.getProductPrice();
    await productDetail.addToCart(1);
    return { productName, productPrice };
}

test.describe('04 - Cart Mutations', () => {
    test.beforeEach(async ({ memberPage }) => {
        const cart = new CartPage(memberPage);
        await cart.clearCart();
    });

    test('Update product quantity in cart adjusts totals', async ({ memberPage }) => {
        const cart = new CartPage(memberPage);

        await addFirstDesktopToCart(memberPage);

        await cart.goto();
        const initialQuantity = await cart.getQuantity(0);
        expect(initialQuantity).toBe(1);
        const initialTotal = await cart.getTotalPrice();
        expect(initialTotal).toBeGreaterThan(0);

        await cart.updateQuantity(0, 3);
        const updatedQuantity = await cart.getQuantity(0);
        expect(updatedQuantity).toBe(3);

        const updatedTotal = await cart.getTotalPrice();
        expect(updatedTotal).toBeGreaterThan(initialTotal);
    });
});

test.describe('05 - Coupon / Discount', () => {
    test.beforeEach(async ({ memberPage }) => {
        const cart = new CartPage(memberPage);
        await cart.clearCart();
    });

    test('Applying invalid coupon keeps totals unchanged', async ({ memberPage }) => {
        const cart = new CartPage(memberPage);

        await addFirstDesktopToCart(memberPage);

        await cart.goto();
        const initialTotal = await cart.getTotalPrice();
        await cart.applyCoupon('INVALID123');

        const status = await cart.couponStatus();
        expect(status).not.toBe('success');

        const message = await cart.getCouponMessage();
        expect(message.toLowerCase()).toContain('coupon');

        const totalAfter = await cart.getTotalPrice();
        expect(totalAfter).toBe(initialTotal);
    });

    test('Applying fallback coupon validates discount outcome', async ({ memberPage }) => {
        const cart = new CartPage(memberPage);

        await addFirstDesktopToCart(memberPage);

        await cart.goto();
        const initialTotal = await cart.getTotalPrice();
        expect(initialTotal).toBeGreaterThan(0);

        await cart.applyCoupon('DISCOUNT10');

        const status = await cart.couponStatus();
        const message = await cart.getCouponMessage();
        expect(message.length).toBeGreaterThan(0);

        const discountedTotal = await cart.getTotalPrice();
        if (status === 'success') {
            expect(discountedTotal).toBeLessThan(initialTotal);
        } else {
            expect(discountedTotal).toBe(initialTotal);
            expect(['error', 'unknown']).toContain(status);
            expect(message.toLowerCase()).toContain('coupon');
        }
    });
});
