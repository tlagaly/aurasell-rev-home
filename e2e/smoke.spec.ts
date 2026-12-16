import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test('the cover loads with the concept framing', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveTitle(/Rev home concept/)
  await expect(page.getByText(/not an Aurasell product/i).first()).toBeVisible()
})

test('the cover has no serious accessibility violations', async ({ page }) => {
  await page.goto('./')
  await page.waitForTimeout(1200) // let the entrance animation settle
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(
    results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
  ).toEqual([])
})
