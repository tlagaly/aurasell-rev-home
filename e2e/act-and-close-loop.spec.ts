import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('Flow 2: act on a deal and close the loop', () => {
  test('the VP acts from the queue, gives a reason, and hears back six days later', async ({
    page,
  }) => {
    await page.goto('./prototype?mode=explore&day=71')
    const queue = page.locator('[data-note="queue"]')
    await expect(queue.getByText('Brightwater Logistics')).toBeVisible()

    await queue.getByText('Brightwater Logistics').click()
    const drawer = page.getByRole('dialog', { name: 'Brightwater Logistics' })
    await expect(drawer.getByText('Why the AI sees it differently')).toBeVisible()

    await drawer.getByRole('button', { name: 'Ask for a CFO call' }).click()
    await expect(
      drawer.getByText('Nothing is sent until you approve.', { exact: false }),
    ).toBeVisible()
    await drawer.getByLabel(/Why\?/).fill('CFO has never met us.')
    await drawer.getByRole('button', { name: 'Approve and send' }).click()

    await expect(
      page.getByText('Decision logged with your reason.', { exact: false }),
    ).toBeVisible()
    await expect(drawer.getByText(/I’ll check back on Mar 22/)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(queue.getByText('Brightwater Logistics')).toHaveCount(0)

    await page.getByLabel('Move through the quarter').fill('77')
    await expect(
      page.locator('[data-note="decisions"]').getByText(/Ruth \(CFO\) joined/),
    ).toBeVisible()
    await expect(page.locator('[data-note="brief"]').getByText(/You acted on/)).toBeVisible()
  })

  test('undo takes the decision back', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=71&deal=orbital')
    const drawer = page.getByRole('dialog', { name: 'Orbital Media' })
    await drawer.getByRole('button', { name: 'Approve 15% discount' }).click()
    await drawer.getByRole('button', { name: 'Approve and send' }).click()
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(drawer.getByRole('button', { name: 'Approve 15% discount' })).toBeVisible()
  })

  test('the deal view has no serious accessibility violations', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=71&deal=brightwater')
    await page.waitForTimeout(600)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([])
  })
})
