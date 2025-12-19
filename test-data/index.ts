export const config = {
    testPassword: process.env.TEST_PASSWORD || 'StrongP@ssw0rd!',
};

let emailCounter = 0;

export function uniqueEmail(prefix: string = 'qa') {
    const stamp = Date.now();
    const counter = emailCounter++;
    return `${prefix}.${stamp}.${counter}@example.test`;
}

export const testUser = {
    email: 'qa.testuser.fixed@example.test',
    password: config.testPassword,
};

export const registrationData = {
    firstName: 'Test',
    lastName: 'User',
};
