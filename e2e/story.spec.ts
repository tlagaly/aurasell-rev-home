import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

test.describe('Story and notes', () => {
  test('the story walks start to finish and drives the live prototype', async ({ page }) => {
    await page.goto('./')
    await page.getByRole('link', { name: 'Walk through the story' }).click()
    const rail = page.getByRole('complementary', { name: 'Story' })
    await expect(rail.getByRole('heading', { name: /A number nobody trusts/ })).toBeVisible()

    const next = rail.getByRole('button', { name: 'Next' })
    const titles: string[] = []
    for (let i = 1; await next.isEnabled(); i++) {
      await next.click()
      await expect(page).toHaveURL(new RegExp(`step=${i}(&|$)`))
      await page.waitForTimeout(350) // let the outgoing step finish its exit animation
      titles.push((await rail.getByRole('heading', { level: 2 }).textContent()) ?? '')
      if (titles.at(-1)?.startsWith('Six days later')) {
        await expect(
          page.locator('[data-note="decisions"]').getByText(/Ruth \(CFO\) joined/),
        ).toBeVisible()
      }
    }
    expect(titles).toContain('What changed, in a few lines')
    expect(titles.at(-1)).toBe('Thanks for walking through it')
  })

  test('arrow keys move through the story and the URL keeps the step', async ({ page }) => {
    await page.goto('./prototype?mode=story&step=4')
    await expect(page.locator('[data-note="brief"]')).toBeVisible()
    await page.keyboard.press('ArrowRight')
    await expect(page).toHaveURL(/step=5/)
  })

  test('notes mode pins design rationale to the screen', async ({ page }) => {
    await page.goto('./prototype?mode=annotate&day=35')
    // Pins show for what's on screen; the road sits below the fold.
    await page.locator('[data-note="moves"]').scrollIntoViewIfNeeded()
    await page.getByRole('button', { name: /Design note \d+: The road to quarter end/ }).click()
    const note = page.getByRole('dialog', { name: 'The road to quarter end' })
    await expect(note.getByText('Observed')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(note).toHaveCount(0)
  })

  test('note markers count up in reading order', async ({ page }) => {
    await page.goto('./prototype?mode=annotate&day=92')
    await page.waitForTimeout(400)
    const labels = await page
      .getByRole('button', { name: /^Design note \d+:/ })
      .evaluateAll((els) =>
        els.map((e) => Number(/note (\d+)/.exec(e.getAttribute('aria-label') ?? '')?.[1])),
      )
    expect(labels.length).toBeGreaterThan(3)
    expect(labels[0]).toBe(1)
    expect([...labels].sort((a, b) => a - b)).toEqual(labels)
  })

  test('the focused view toggles on and off and keeps it in the URL', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=35')
    await page.getByRole('button', { name: 'Focus', exact: true }).click()
    await expect(page).toHaveURL(/view=focus/)
    await expect(page.getByRole('region', { name: 'Needs you' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'The road to quarter end' })).toHaveCount(0)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([])
    await page.getByRole('button', { name: 'Exit focus' }).click()
    await expect(page).not.toHaveURL(/view=focus/)
    await expect(page.getByRole('region', { name: 'The road to quarter end' })).toBeVisible()
  })

  test('the Account phase drafts the story upward', async ({ page }) => {
    await page.goto('./prototype?mode=explore&day=92')
    await expect(page.locator('[data-note="story-draft"]').getByText(/Q1 closed at/)).toBeVisible()
    await expect(
      page.getByRole('heading', { name: /How close were the Feb 4 calls/ }),
    ).toBeVisible()
  })

  test('story pages have no serious accessibility violations', async ({ page }) => {
    for (const step of [0, 1, 2, 13, 14]) {
      await page.goto(`./prototype?mode=story&step=${step}`)
      await page.waitForTimeout(700)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
      expect(
        results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
        `step ${step}`,
      ).toEqual([])
    }
  })
})
