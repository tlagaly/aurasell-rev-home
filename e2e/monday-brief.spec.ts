import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('Flow 1: the Monday brief', () => {
  test('week 6 opens on a written brief that cites what moved', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=35')
    await expect(
      page.getByRole('heading', { name: /what moved since the last call/i }),
    ).toBeVisible()
    await expect(page.getByRole('button', { name: 'Brightwater Logistics' }).first()).toBeVisible()
    await page.getByRole('button', { name: 'source' }).first().click()
    await expect(page.getByText(/Changes under \$100K are held back/)).toBeVisible()
  })

  test('the number shows every caller with a track record', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=35')
    for (const who of ['Maya', 'AI', 'Managers', 'Reps'])
      await expect(
        page.locator('[data-note="callers"]').getByText(who, { exact: true }),
      ).toBeVisible()
    await expect(page.getByText('usually 18% high')).toBeVisible()
  })

  test('the scrubber moves the home through the quarter', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=10')
    await expect(page.getByRole('heading', { name: /Is there enough pipeline/i })).toBeVisible()
    await page.getByLabel('Move through the quarter').fill('35')
    await expect(page.getByText(/Since the Feb 4 forecast call/)).toBeVisible()
    await expect(page).toHaveURL(/day=35/)
  })

  test('no serious accessibility violations on the home', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=35')
    await page.waitForTimeout(600)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([])
  })
})
