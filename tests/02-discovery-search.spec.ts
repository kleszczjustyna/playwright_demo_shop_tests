import { test, expect } from './fixtures';
import { HomePage } from '../pages/home.page';
import { SearchPage } from '../pages/search.page';
import { ProductDetailPage } from '../pages/product-detail.page';
import { CartPage } from '../pages/cart.page';

const ELECTRONICS_TERM = 'electronics';
const FALLBACK_TERM = 'camera';

function normalize(text: string): string {
    return text.toLowerCase();
}

test.describe('02 - Discover Products — Path A (Search + Filter)', () => {
    test('Search for electronics with conditional fallback', async ({ memberPage }) => {
        const home = new HomePage(memberPage);
        const search = new SearchPage(memberPage);

        await home.goto();

        let searchTerm = ELECTRONICS_TERM;
        await home.search(searchTerm);
        const outcome = await search.waitForResults();

        if (outcome === 'products') {
            const titles = await search.productTitles();
            expect(titles.length).toBeGreaterThan(0);
            titles.forEach((title) => {
                expect(normalize(title)).toContain(ELECTRONICS_TERM);
            });
        } else {
            await expect(search.noResultsMessage).toBeVisible();
            const emptyTitles = await search.productTitles();
            expect(emptyTitles.length).toBe(0);

            searchTerm = FALLBACK_TERM;
            await home.search(searchTerm);
            await search.expectProducts();
            const fallbackTitles = await search.productTitles();
            expect(fallbackTitles.length).toBeGreaterThan(0);
            fallbackTitles.forEach((title) => {
                expect(normalize(title)).toContain(searchTerm);
            });
        }
    });

    test('Apply price range filter and verify search results', async ({ memberPage }) => {
        const home = new HomePage(memberPage);
        const search = new SearchPage(memberPage);

        await home.goto();
        let searchTerm = ELECTRONICS_TERM;
        await home.search(searchTerm);
        let outcome = await search.waitForResults();

        if (outcome !== 'products') {
            await home.search(FALLBACK_TERM);
            await search.expectProducts();
            outcome = 'products';
            searchTerm = FALLBACK_TERM;
        }

        const baselinePrices = await search.productPrices();
        expect(baselinePrices.length).toBeGreaterThan(0);

        await search.applyPriceRange(0, 2000);
        await search.expectProducts();

        const filteredPrices = await search.productPrices();
        expect(filteredPrices.length).toBeGreaterThan(0);
        filteredPrices.forEach((price) => {
            expect(price).toBeGreaterThanOrEqual(0);
            expect(price).toBeLessThanOrEqual(2000);
        });

        const titles = await search.productTitles();
        expect(titles.length).toBeGreaterThan(0);
        titles.forEach((title) => {
            expect(normalize(title)).toContain(searchTerm);
        });
    });

    test('Handle narrow price filter with no results when needed', async ({ memberPage }) => {
        const home = new HomePage(memberPage);
        const search = new SearchPage(memberPage);

        await home.goto();
        let searchTerm = ELECTRONICS_TERM;
        await home.search(searchTerm);
        let outcome = await search.waitForResults();

        if (outcome !== 'products') {
            await expect(search.noResultsMessage).toBeVisible();
            searchTerm = FALLBACK_TERM;
            await home.search(searchTerm);
            await search.expectProducts();
            outcome = 'products';
        }

        await search.applyPriceRange(undefined, 1);
        const postFilterOutcome = await search.waitForResults(4000);

        if (postFilterOutcome === 'products') {
            const prices = await search.productPrices();
            expect(prices.length).toBeGreaterThan(0);
            prices.forEach((price) => {
                expect(price).toBeLessThanOrEqual(1);
            });
        } else {
            await expect(search.noResultsMessage).toBeVisible();
        }
    });

    test('Add camera product to cart from search results', async ({ memberPage }) => {
        const home = new HomePage(memberPage);
        const search = new SearchPage(memberPage);
        const productDetail = new ProductDetailPage(memberPage);
        const cart = new CartPage(memberPage);

        await home.goto();
        await cart.clearCart();
        let searchTerm = ELECTRONICS_TERM;
        await home.search(searchTerm);
        const outcome = await search.waitForResults();

        if (outcome !== 'products') {
            searchTerm = FALLBACK_TERM;
            await home.search(searchTerm);
            await search.expectProducts();
        }

        const titles = await search.productTitles();
        expect(titles.length).toBeGreaterThan(0);
        titles.forEach((title) => {
            expect(normalize(title)).toContain(searchTerm);
        });

        await search.openFirstResult();
        const productName = await productDetail.getProductName();
        expect(productName.length).toBeGreaterThan(0);

        await productDetail.addToCart(1);

        await cart.goto();
        const cartProductName = await cart.getProductName(0);
        const normalizedCartName = normalize(cartProductName);
        const normalizedProductName = normalize(productName);
        const tokens = normalizedProductName.split(/\s+/).filter(Boolean);
        const core = tokens.slice(0, Math.min(2, tokens.length)).join(' ');
        expect(normalizedCartName).toContain(core);
        if (searchTerm === FALLBACK_TERM) {
            expect(normalizedCartName).toContain(searchTerm);
        }
    });
});
