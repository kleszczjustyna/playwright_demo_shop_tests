import { Page, Locator } from '@playwright/test';

export class HeaderComponent {
    readonly page: Page;

    readonly registerLink: Locator;
    readonly loginLink: Locator;
    readonly logoutLink: Locator;
    readonly myAccountLink: Locator;
    readonly cartLink: Locator;
    readonly wishlistLink: Locator;

    readonly searchBox: Locator;
    readonly searchInput: Locator;
    readonly searchButton: Locator;

    readonly topMenu: Locator;

    constructor(page: Page) {
        this.page = page;

        this.registerLink = page.getByRole('link', { name: 'Register' });
        this.loginLink = page.getByRole('link', { name: 'Log in' });
        this.logoutLink = page.getByRole('link', { name: 'Log out' });
        this.myAccountLink = page.getByRole('link', { name: 'My account' });
        this.cartLink = page.locator('#topcartlink');
        this.wishlistLink = page.getByRole('link', { name: 'Wishlist' });

        this.searchBox = page.locator('.search-box');
        this.searchInput = this.searchBox.locator('#small-searchterms');
        this.searchButton = this.searchBox.locator('input[type="submit"]');

        this.topMenu = page.locator('.top-menu');
    }

    async search(query: string) {
        await this.searchInput.click();
        await this.searchInput.fill(query);
        await this.searchButton.click();
        await this.page.waitForLoadState('domcontentloaded');
    }

    async navigateToCategory(categoryName: string) {
        await this.topMenu.getByRole('link', { name: categoryName, exact: true }).click();
        await this.page.waitForLoadState('networkidle');
    }

    async navigateToSubcategory(subcategoryName: string) {
        await this.topMenu.getByRole('link', { name: subcategoryName }).first().click();
        await this.page.waitForLoadState('networkidle');
    }

    async openCart() {
        await this.cartLink.click();
    }

    async getCartItemCount(): Promise<string> {
        return (await this.cartLink.locator('.cart-qty').textContent()) || '(0)';
    }
}
