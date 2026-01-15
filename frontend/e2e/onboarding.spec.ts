import { test, expect } from '@playwright/test';

test.describe('Property Onboarding', () => {
  test.skip('complete onboarding flow with new property', async ({ page }) => {
    // This test requires authenticated user
    // Skip until auth helpers are implemented

    await page.goto('/onboarding');

    // Should show onboarding wizard
    await expect(page.locator('h2:has-text("Add Property")')).toBeVisible();

    // Step 1: Address
    await page.fill('input[name="street"]', '123 Test Street');
    await page.fill('input[name="city"]', 'Berlin');
    await page.fill('input[name="postal_code"]', '10115');
    await page.selectOption('select[name="country"]', 'Germany');

    // Check if Next button is enabled
    const nextButton = page.locator('button:has-text("Next")');
    await expect(nextButton).toBeEnabled();
    await nextButton.click();

    // Step 2: Property Type
    await expect(page.locator('text=Property Type')).toBeVisible();

    // Select apartment
    await page.click('button:has-text("Apartment")');

    // Fill bedrooms and bathrooms
    await page.fill('input[name="bedrooms"]', '2');
    await page.fill('input[name="bathrooms"]', '1');

    await page.click('button:has-text("Next")');

    // Step 3: Size and Year
    await expect(page.locator('text=Property Details')).toBeVisible();

    await page.fill('input[name="usable_area_sqm"]', '75');
    await page.fill('input[name="construction_year"]', '2010');

    await page.click('button:has-text("Next")');

    // Step 4: Financial Information (Optional)
    await expect(page.locator('text=Financial Information')).toBeVisible();

    // Can skip or fill optional fields
    await page.fill('input[name="purchase_price"]', '300000');
    await page.fill('input[name="monthly_rent"]', '1500');

    // Complete onboarding
    await page.click('button:has-text("Complete")');

    // Should redirect to dashboard
    await expect(page).toHaveURL(/\/dashboard/);

    // Should see success message or new property
    await expect(
      page.locator('text=/property added|success/i')
    ).toBeVisible({ timeout: 5000 });
  });

  test.skip('validates required fields in onboarding', async ({ page }) => {
    await page.goto('/onboarding');

    // Try to proceed without filling required fields
    await page.click('button:has-text("Next")');

    // Should show validation errors
    await expect(page.locator('text=/required/i')).toBeVisible();

    // Fill partial data
    await page.fill('input[name="street"]', '123 Test St');
    // Don't fill city

    await page.click('button:has-text("Next")');

    // Should still show validation error for city
    await expect(page.locator('text=/city.*required/i')).toBeVisible();
  });

  test.skip('allows navigating back in onboarding wizard', async ({ page }) => {
    await page.goto('/onboarding');

    // Complete first step
    await page.fill('input[name="street"]', '123 Test St');
    await page.fill('input[name="city"]', 'Berlin');
    await page.fill('input[name="postal_code"]', '10115');
    await page.click('button:has-text("Next")');

    // Should be on step 2
    await expect(page.locator('text=Property Type')).toBeVisible();

    // Click back button
    await page.click('button:has-text("Back")');

    // Should be back on step 1
    await expect(page.locator('input[name="street"]')).toHaveValue('123 Test St');
  });

  test.skip('shows progress indicator in onboarding', async ({ page }) => {
    await page.goto('/onboarding');

    // Should show step indicator
    await expect(page.locator('text=/step 1/i')).toBeVisible();

    // Complete first step
    await page.fill('input[name="street"]', '123 Test St');
    await page.fill('input[name="city"]', 'Berlin');
    await page.fill('input[name="postal_code"]', '10115');
    await page.click('button:has-text("Next")');

    // Should show step 2
    await expect(page.locator('text=/step 2/i')).toBeVisible();
  });

  test.skip('validates postal code format', async ({ page }) => {
    await page.goto('/onboarding');

    await page.fill('input[name="street"]', '123 Test St');
    await page.fill('input[name="city"]', 'Berlin');

    // Try invalid postal code
    await page.fill('input[name="postal_code"]', 'INVALID');
    await page.click('button:has-text("Next")');

    // Should show validation error
    await expect(page.locator('text=/invalid.*postal/i')).toBeVisible();

    // Try valid postal code
    await page.fill('input[name="postal_code"]', '10115');
    await page.click('button:has-text("Next")');

    // Should proceed to next step
    await expect(page.locator('text=Property Type')).toBeVisible();
  });

  test.skip('validates construction year', async ({ page }) => {
    await page.goto('/onboarding');

    // Navigate to step 3
    await page.fill('input[name="street"]', '123 Test St');
    await page.fill('input[name="city"]', 'Berlin');
    await page.fill('input[name="postal_code"]', '10115');
    await page.click('button:has-text("Next")');

    await page.click('button:has-text("Apartment")');
    await page.fill('input[name="bedrooms"]', '2');
    await page.click('button:has-text("Next")');

    // Try future year
    const futureYear = new Date().getFullYear() + 10;
    await page.fill('input[name="construction_year"]', futureYear.toString());
    await page.click('button:has-text("Next")');

    // Should show validation error
    await expect(page.locator('text=/invalid.*year/i')).toBeVisible();

    // Try very old year
    await page.fill('input[name="construction_year"]', '1800');
    await page.click('button:has-text("Next")');

    // Should show validation error
    await expect(page.locator('text=/invalid.*year/i')).toBeVisible();

    // Try valid year
    await page.fill('input[name="construction_year"]', '2010');
    await page.click('button:has-text("Next")');

    // Should proceed
    await expect(page.locator('text=Financial Information')).toBeVisible();
  });

  test.skip('can skip optional financial information', async ({ page }) => {
    await page.goto('/onboarding');

    // Complete required steps
    await page.fill('input[name="street"]', '123 Test St');
    await page.fill('input[name="city"]', 'Berlin');
    await page.fill('input[name="postal_code"]', '10115');
    await page.click('button:has-text("Next")');

    await page.click('button:has-text("Apartment")');
    await page.fill('input[name="bedrooms"]', '2');
    await page.click('button:has-text("Next")');

    await page.fill('input[name="usable_area_sqm"]', '75');
    await page.fill('input[name="construction_year"]', '2010');
    await page.click('button:has-text("Next")');

    // Skip financial information
    await page.click('button:has-text("Skip")');

    // Should complete onboarding
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
