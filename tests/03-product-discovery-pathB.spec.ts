import { test, expect } from './fixtures';
import { HomePage } from '../pages/home.page';
import { CategoryPage } from '../pages/category.page';
import { ProductDetailPage } from '../pages/product-detail.page';
import { CartPage } from '../pages/cart.page';

const CATEGORY_APPAREL = 'Apparel & Shoes';

test.describe('03 - Product Discovery — Path B (Category Navigation)', () => {
    test.beforeEach(async ({ memberPage }) => {
        const cart = new CartPage(memberPage);
        await cart.clearCart();
    });

    test('Browse products via category and open product details', async ({ memberPage }) => {
        const home = new HomePage(memberPage);
        const category = new CategoryPage(memberPage);
        const productDetail = new ProductDetailPage(memberPage);

        await home.goto();
        await home.navigateToCategory(CATEGORY_APPAREL);
        await category.assertListLoaded();

        await category.openFirstProduct();

        await expect(productDetail.productName).toBeVisible();
        const productName = await productDetail.getProductName();
        expect(productName.length).toBeGreaterThan(0);
    });

    test('Add product to cart from category listing', async ({ memberPage }) => {
        const home = new HomePage(memberPage);
        const category = new CategoryPage(memberPage);
        const productDetail = new ProductDetailPage(memberPage);
        const cart = new CartPage(memberPage);

        await home.goto();
        await home.navigateToCategory(CATEGORY_APPAREL);
        await category.assertListLoaded();

        await category.openFirstProduct();
        const productName = await productDetail.getProductName();
        const productPrice = await productDetail.getProductPrice();

        await productDetail.addToCart(1);

        await cart.goto();
        const itemCount = await cart.getItemCount();
        expect(itemCount).toBeGreaterThan(0);

        const cartProductName = await cart.getProductName(0);
        expect(cartProductName).toContain(productName);

        const cartQuantity = await cart.getQuantity(0);
        expect(cartQuantity).toBe(1);

        const cartPrice = await cart.getProductPrice(0);
        expect(cartPrice).toBe(productPrice);
    });
});
