import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('Act on a deal and close the loop', () => {
  test('Maya checks the evidence, shapes the move, sends it, and hears back', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=71')
    const moves = page.locator('[data-note="moves"]')
    await expect(moves.getByText('Brightwater Logistics')).toBeVisible()
    await expect(page.getByText(/Three moves/).first()).toBeVisible()

    const row = moves.locator('li', { hasText: 'Brightwater Logistics' }).first()
    await row.getByRole('button', { name: 'Shape this move' }).click()
    const shape = page.locator('[data-note="shape"]')

    // Nothing goes out until every assumption is checked and there's a reason.
    const send = shape.getByRole('button', { name: 'Send to Rosa first' })
    await expect(send).toBeDisabled()
    for (const group of await shape.getByRole('radiogroup').all()) {
      await group.getByRole('radio', { name: 'Right' }).click()
    }
    await expect(send).toBeDisabled()

    // Shaping the move rewrites the draft.
    await shape.getByRole('button', { name: /Me and Victor/ }).click()
    await expect(shape.getByLabel('Message draft')).toHaveValue(/Victor, our CRO/)

    await shape.getByLabel('Reason, one line').fill('CFO has never met us.')
    await send.click()
    await expect(
      page.getByText('Decision logged with your reason.', { exact: false }),
    ).toBeVisible()
    await expect(moves.getByRole('button', { name: 'Shape this move' })).toHaveCount(2)
    await expect(
      page.locator('[data-note="decisions"]').getByText(/Who joins: Me and Victor/),
    ).toBeVisible()

    await page.getByLabel('Move through the quarter').fill('77')
    await expect(
      page.locator('[data-note="decisions"]').getByText(/Ruth \(CFO\) joined/),
    ).toBeVisible()
    await expect(page.locator('[data-note="brief"]').getByText(/You acted on/)).toBeVisible()
  })

  test('not being sure of the evidence turns the move into a question for the rep', async ({
    page,
  }) => {
    await page.goto('./prototype?mode=explore&day=71')
    const row = page.locator('[data-note="moves"] li', { hasText: 'Orbital Media' }).first()
    await row.getByRole('button', { name: 'Shape this move' }).click()
    const shape = page.locator('[data-note="shape"]')
    const groups = await shape.getByRole('radiogroup').all()
    await groups[0]!.getByRole('radio', { name: 'Right' }).click()
    await groups[1]!.getByRole('radio', { name: 'Right' }).click()
    await groups[2]!.getByRole('radio', { name: 'Not sure' }).click()
    await shape.getByRole('button', { name: 'Ask Sofia first' }).click()
    await expect(page.getByText(/Asked Sofia/)).toBeVisible()
    await expect(row.getByText(/Waiting on Sofia/)).toBeVisible()
  })

  test('a wrong assumption is corrected and kept with the decision', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=71')
    const row = page.locator('[data-note="moves"] li', { hasText: 'Halden' }).first()
    await row.getByRole('button', { name: 'Shape this move' }).click()
    const shape = page.locator('[data-note="shape"]')
    const groups = await shape.getByRole('radiogroup').all()
    await groups[0]!.getByRole('radio', { name: 'Right' }).click()
    await groups[1]!.getByRole('radio', { name: 'Wrong' }).click()
    await shape.getByLabel("What's actually true?").fill('They met once in January')
    await groups[2]!.getByRole('radio', { name: 'Right' }).click()
    await shape.getByLabel('Reason, one line').fill('Lawyers should just talk.')
    await shape.getByRole('button', { name: 'Send to Priya first' }).click()
    await expect(
      page.locator('[data-note="decisions"]').getByText(/They met once in January/),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Undo' }).click()
    await expect(page.locator('[data-note="decisions"]')).toHaveCount(0)
  })

  test('the deal view links to the move instead of approving it in place', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=71&deal=brightwater')
    const drawer = page.getByRole('dialog', { name: 'Brightwater Logistics' })
    await expect(drawer.getByText('Why the AI sees it differently')).toBeVisible()
    await drawer.getByRole('button', { name: 'Shape this move' }).click()
    await expect(page.locator('[data-note="shape"]')).toBeVisible()
  })

  test('the home and an open move have no serious accessibility violations', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=71')
    await page
      .locator('[data-note="moves"] li', { hasText: 'Brightwater' })
      .first()
      .getByRole('button', { name: 'Shape this move' })
      .click()
    await page.waitForTimeout(600)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([])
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

test.describe('Ask the data', () => {
  test('suggested questions answer with sources, and typed ones fall back', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=71')
    const ask = page.locator('[data-note="ask"]')
    await ask.getByRole('button', { name: /What gets us from/ }).click()
    const answer = page.getByRole('dialog', { name: /What gets us from/ })
    await expect(answer.getByText(/Three moves worth/)).toBeVisible()
    await expect(answer.getByText('Sources')).toBeVisible()
    await expect(answer.getByText('What I can’t see')).toBeVisible()
    await expect(answer.getByRole('button', { name: 'Ask Kai in RevOps' })).toBeVisible()
    await ask.getByLabel('Ask a question').fill('how do we reach plan')
    await ask.getByRole('button', { name: 'Ask', exact: true }).click()
    await expect(page.getByRole('dialog').getByText(/Closest question I can answer/)).toBeVisible()
    const results = await new AxeBuilder({ page })
      .include('[data-note="ask"]')
      .include('[role="dialog"]')
      .analyze()
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([])
  })

  test('the rail numbers what needs Maya and opens a move in its place', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=71')
    const start = page.getByRole('region', { name: 'Needs you' })
    await expect(start.getByRole('button', { name: /^Move \d: / })).toHaveCount(3)
    await expect(start.getByText(/\$2\.4M of commit has had no buyer reply/)).toBeVisible()
    await start.getByRole('button', { name: 'Move 1: Halden Manufacturing' }).click()
    await expect(page.getByText('Is this right?')).toBeVisible()
    await expect(
      page.getByRole('button', { name: /Shape this move: .*Halden.*number 1/ }),
    ).toHaveAttribute('aria-expanded', 'true')
  })
})
