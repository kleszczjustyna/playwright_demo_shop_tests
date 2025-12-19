import { test, expect } from './fixtures';
import { HomePage } from '../pages/home.page';
import { AuthPage } from '../pages/auth.page';
import { uniqueEmail, config, testUser } from '../test-data';

const password = config.testPassword;

test.describe('01 - User Registration & Validation', () => {
    test('Validate empty registration form - covers "at least one validation case"', async ({
        guestPage,
    }) => {
        const home = new HomePage(guestPage);
        const auth = new AuthPage(guestPage);
        await home.goto();
        await auth.openRegister();
        await auth.submitEmptyRegisterExpectErrors();
    });

    test('Register a new user successfully', async ({ guestPage }) => {
        const home = new HomePage(guestPage);
        const auth = new AuthPage(guestPage);
        const email = uniqueEmail('newuser');

        await home.goto();
        await auth.openRegister();
        await auth.registerNewUser(email, password);
        await auth.assertLoggedIn();
    });
});

test.describe('02 - Login & Session Management', () => {
    test('Login with valid credentials', async ({ guestPage }) => {
        const home = new HomePage(guestPage);
        const auth = new AuthPage(guestPage);

        await home.goto();
        await auth.openLogin();
        await auth.login(testUser.email, testUser.password);
        await auth.assertLoggedIn();
    });

    test('Session persistence after page reload', async ({ guestPage }) => {
        const home = new HomePage(guestPage);
        const auth = new AuthPage(guestPage);

        await home.goto();
        await auth.openLogin();
        await auth.login(testUser.email, testUser.password);
        await auth.assertLoggedIn();

        await guestPage.reload();
        await auth.assertLoggedIn();
    });

    test('Logout successfully', async ({ guestPage }) => {
        const home = new HomePage(guestPage);
        const auth = new AuthPage(guestPage);

        await home.goto();
        await auth.openLogin();
        await auth.login(testUser.email, testUser.password);
        await auth.assertLoggedIn();

        await auth.logout();
        await expect(auth.header.loginLink).toBeVisible();
    });
});
