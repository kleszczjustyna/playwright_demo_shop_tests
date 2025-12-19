import { test, expect } from './fixtures';
import { HomePage } from '../pages/home.page';
import { CategoryPage } from '../pages/category.page';
import { ProductDetailPage } from '../pages/product-detail.page';
import { CartPage } from '../pages/cart.page';

test.describe('05 - E2E Guest User Journey', () => {
    test('Complete guest happy path: Browse → Add to cart → Update cart', async ({ guestPage }) => {
        const home = new HomePage(guestPage);
        const category = new CategoryPage(guestPage);
        const productDetail = new ProductDetailPage(guestPage);
        const cart = new CartPage(guestPage);

        await home.goto();

        await home.navigateToCategory('Apparel & Shoes');
        await category.assertListLoaded();

        await category.openFirstProduct();
        await expect(productDetail.productName).toBeVisible();
        const productName = await productDetail.getProductName();
        expect(productName.length).toBeGreaterThan(0);

        await productDetail.addToCart(2);

        await cart.goto();
        const itemCount = await cart.getItemCount();
        expect(itemCount).toBe(1);

        const cartProductName = await cart.getProductName(0);
        expect(cartProductName).toContain(productName);

        const initialQuantity = await cart.getQuantity(0);
        expect(initialQuantity).toBe(2);

        const totalBeforeUpdate = await cart.getTotalPrice();
        expect(totalBeforeUpdate).toBeGreaterThan(0);

        await cart.updateQuantity(0, 5);
        const updatedQuantity = await cart.getQuantity(0);
        expect(updatedQuantity).toBe(5);

        const totalAfterUpdate = await cart.getTotalPrice();
        expect(totalAfterUpdate).toBeGreaterThan(totalBeforeUpdate);
    });
});
