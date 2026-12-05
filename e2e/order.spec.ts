import { test, expect } from '@playwright/test'

test('customer places an order end to end', async ({ page }) => {
  await page.goto('/')

  // Find an in-stock product and go to its page
  const card = page.locator('a[href^="/product/"]').first()
  await card.click()

  // Add to cart
  await page.getByRole('button', { name: /add to cart/i }).click()

  // Go to cart
  await page.goto('/cart')
  await expect(page.getByText(/subtotal/i)).toBeVisible()

  // Go to checkout
  await page.getByRole('link', { name: /checkout/i }).click()

  // Fill form
  await page.getByLabel(/name/i).fill('Nguyen Van A')
  await page.getByLabel(/phone/i).fill('0901234567')
  await page.getByLabel(/email/i).fill('a@example.com')
  await page.getByLabel(/address/i).fill('123 Le Loi, Q1, TPHCM')

  await page.getByRole('button', { name: /place order/i }).click()

  // Confirmation page
  await expect(page).toHaveURL(/\/confirmation/)
  await expect(page.getByText(/TO-/)).toBeVisible()
})
