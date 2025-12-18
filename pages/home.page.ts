import { Page } from '@playwright/test';
import { HeaderComponent } from '../components/header.component';

export class HomePage {
    readonly page: Page;
    readonly header: HeaderComponent;

    constructor(page: Page) {
        this.page = page;
        this.header = new HeaderComponent(page);
    }

    async goto() {
        await this.page.goto('/');
    }

    async search(query: string) {
        await this.header.search(query);
    }

    async navigateToCategory(categoryName: string) {
        await this.header.navigateToCategory(categoryName);
    }
}
