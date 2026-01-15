import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to home page before each test
    await page.goto('/');
  });

  test('redirects unauthenticated user to login', async ({ page }) => {
    // Should redirect to login page
    await expect(page).toHaveURL('/login');

    // Should show login form
    await expect(page.locator('h2:has-text("Sign In")')).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('shows validation errors for invalid login', async ({ page }) => {
    await page.goto('/login');

    // Try to submit without filling fields
    await page.click('button[type="submit"]');

    // Should show validation errors
    await expect(page.locator('text=/required/i')).toBeVisible();
  });

  test('navigates to signup page', async ({ page }) => {
    await page.goto('/login');

    // Click "Sign Up" link
    await page.click('text=Sign Up');

    // Should navigate to signup page
    await expect(page).toHaveURL('/signup');
    await expect(page.locator('h2:has-text("Create Account")')).toBeVisible();
  });

  test('complete signup flow', async ({ page }) => {
    await page.goto('/signup');

    // Fill signup form with unique email
    const timestamp = Date.now();
    const email = `test-${timestamp}@example.com`;
    const password = 'SecurePass123!';

    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', password);

    // Submit form
    await page.click('button[type="submit"]');

    // Should redirect to onboarding or dashboard
    await expect(page).toHaveURL(/\/(onboarding|dashboard)/);
  });

  test('validates password strength', async ({ page }) => {
    await page.goto('/signup');

    const email = 'test@example.com';

    await page.fill('input[type="email"]', email);

    // Try weak password
    await page.fill('input[type="password"]', '123');
    await page.click('button[type="submit"]');

    // Should show password strength error
    await expect(page.locator('text=/password.*strong/i')).toBeVisible();
  });

  test('prevents duplicate email registration', async ({ page }) => {
    await page.goto('/signup');

    // Try to register with existing email
    await page.fill('input[type="email"]', 'existing@example.com');
    await page.fill('input[type="password"]', 'SecurePass123!');
    await page.click('button[type="submit"]');

    // Should show error message
    await expect(page.locator('text=/already exists|duplicate/i')).toBeVisible();
  });
});

test.describe('Dashboard Access', () => {
  test('requires authentication for dashboard', async ({ page }) => {
    // Try to access dashboard without auth
    await page.goto('/dashboard');

    // Should redirect to login
    await expect(page).toHaveURL('/login');
  });

  test('requires authentication for portfolio', async ({ page }) => {
    // Try to access portfolio without auth
    await page.goto('/portfolio');

    // Should redirect to login
    await expect(page).toHaveURL('/login');
  });

  test('requires authentication for property detail', async ({ page }) => {
    // Try to access property detail without auth
    await page.goto('/property/123');

    // Should redirect to login
    await expect(page).toHaveURL('/login');
  });
});

test.describe('Logout', () => {
  test.skip('user can logout successfully', async ({ page }) => {
    // This test requires being logged in
    // Skip for now, implement after auth helpers are ready

    await page.goto('/dashboard');

    // Click logout button
    await page.click('text=Sign Out');

    // Should redirect to login
    await expect(page).toHaveURL('/login');

    // Should not be able to access dashboard
    await page.goto('/dashboard');
    await expect(page).toHaveURL('/login');
  });
});
