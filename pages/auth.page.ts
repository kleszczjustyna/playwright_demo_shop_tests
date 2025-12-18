import { Page, Locator, expect } from '@playwright/test';
import { HeaderComponent } from '../components/header.component';

export class AuthPage {
    readonly page: Page;
    readonly header: HeaderComponent;

    readonly registerHeading: Locator;
    readonly genderFemale: Locator;
    readonly firstNameInput: Locator;
    readonly lastNameInput: Locator;
    readonly emailInput: Locator;
    readonly passwordInput: Locator;
    readonly confirmPasswordInput: Locator;
    readonly registerButton: Locator;

    readonly loginHeading: Locator;
    readonly loginButton: Locator;

    readonly firstNameError: Locator;
    readonly lastNameError: Locator;
    readonly emailError: Locator;
    readonly passwordError: Locator;
    readonly confirmPasswordError: Locator;
    readonly successMessage: Locator;
    readonly continueButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.header = new HeaderComponent(page);

        this.registerHeading = page.getByRole('heading', { name: 'Register' });
        this.genderFemale = page.getByRole('radio', { name: 'Female' });
        this.firstNameInput = page.getByLabel('First name');
        this.lastNameInput = page.getByLabel('Last name');
        this.emailInput = page.getByLabel('Email');
        this.passwordInput = page.locator('#Password');
        this.confirmPasswordInput = page.locator('#ConfirmPassword');
        this.registerButton = page.locator('#register-button');

        this.loginHeading = page.getByRole('heading', { name: 'Login' });
        this.loginButton = page.locator('.login-button');

        this.firstNameError = page.getByText('First name is required.');
        this.lastNameError = page.getByText('Last name is required.');
        this.emailError = page.getByText('Email is required.');
        this.passwordError = page.getByText('Password is required.').first();
        this.confirmPasswordError = page.getByText('Password is required.').last();
        this.successMessage = page.locator('.result');
        this.continueButton = page.locator('.button-1.register-continue-button');
    }

    async openRegister() {
        await this.header.registerLink.click();
        await expect(this.registerHeading).toBeVisible();
    }

    async openLogin() {
        await this.header.loginLink.click();
        await expect(this.loginHeading).toBeVisible();
    }

    async assertLoggedIn() {
        await expect(this.header.logoutLink).toBeVisible();
    }

    async logout() {
        await this.header.logoutLink.click();
        await expect(this.header.loginLink).toBeVisible();
    }

    async submitEmptyRegisterExpectErrors() {
        await this.registerButton.click();
        await expect(this.firstNameError).toBeVisible();
        await expect(this.lastNameError).toBeVisible();
        await expect(this.emailError).toBeVisible();
    }

    async registerNewUser(email: string, password: string, firstName?: string, lastName?: string) {
        const { registrationData } = await import('../test-data');
        await this.genderFemale.check();
        await this.firstNameInput.fill(firstName ?? registrationData.firstName);
        await this.lastNameInput.fill(lastName ?? registrationData.lastName);
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.confirmPasswordInput.fill(password);
        await this.registerButton.click();
        await expect(this.successMessage).toBeVisible();
        await this.continueButton.click();
    }

    async submitInvalidEmailExpectError(invalidEmail: string) {
        await this.emailInput.fill(invalidEmail);
        await this.registerButton.click();
        const emailFormatError = this.page.getByText('Wrong email');
        await expect(emailFormatError).toBeVisible();
    }

    async submitWeakPasswordExpectError(weakPassword: string) {
        await this.genderFemale.check();
        await this.firstNameInput.fill('Test');
        await this.lastNameInput.fill('User');
        await this.emailInput.fill('test@example.com');
        await this.passwordInput.fill(weakPassword);
        await this.confirmPasswordInput.fill(weakPassword);
        await this.registerButton.click();
        const passwordError = this.page.getByText(/must have at least|too short/i);
        await expect(passwordError).toBeVisible();
    }

    async submitMismatchedPasswordsExpectError(password: string, confirmPassword: string) {
        await this.genderFemale.check();
        await this.firstNameInput.fill('Test');
        await this.lastNameInput.fill('User');
        await this.emailInput.fill('test@example.com');
        await this.passwordInput.fill(password);
        await this.confirmPasswordInput.fill(confirmPassword);
        await this.registerButton.click();
        const mismatchError = this.page.getByText(
            /password and confirmation password do not match/i
        );
        await expect(mismatchError).toBeVisible();
    }

    async login(email: string, password: string) {
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
        await expect(this.header.logoutLink).toBeVisible();
    }
}
