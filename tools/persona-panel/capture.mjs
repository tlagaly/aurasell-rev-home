// Captures the screens the persona panel looks at.
// Usage: node tools/persona-panel/capture.mjs [baseUrl] [outDir]
// Default base is the local dev server (npm run dev). Screens come from scenarios.json.
import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const base = process.argv[2] ?? 'http://localhost:5173/aurasell/rev-home'
const out = process.argv[3] ?? join(here, 'out')
const { screens } = JSON.parse(await readFile(join(here, 'scenarios.json'), 'utf8'))

await mkdir(out, { recursive: true })
// Set CHROMIUM_PATH if Playwright's own browser isn't installed (e.g. /opt/pw-browsers/chromium).
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
)
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  reducedMotion: 'reduce',
})

for (const s of screens) {
  await page.goto(`${base}/prototype?mode=explore&day=${s.day}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(600)
  for (const step of s.steps ?? []) {
    if (step.click)
      await page
        .getByRole(step.role ?? 'button', { name: new RegExp(step.click, 'i') })
        .first()
        .click()
    if (step.wait) await page.waitForTimeout(step.wait)
  }
  await page.waitForTimeout(400)
  // Glance shot: only what fits on a laptop screen, the way a 5-second test sees it.
  await page.screenshot({ path: join(out, `${s.id}-glance.png`) })
  // Full shot: the whole page, for task tests. The app scrolls an inner pane, so unclip it first.
  const h = await page.evaluate(() => {
    let tallest = document.documentElement.scrollHeight
    for (const el of document.querySelectorAll('*')) {
      const cs = getComputedStyle(el)
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 4) {
        tallest = Math.max(tallest, el.scrollHeight + el.getBoundingClientRect().top)
      }
    }
    return Math.ceil(tallest)
  })
  await page.setViewportSize({ width: 1440, height: Math.min(h, 12000) })
  await page.waitForTimeout(400)
  await page.screenshot({ path: join(out, `${s.id}-full.png`) })
  await page.setViewportSize({ width: 1440, height: 900 })
  console.log(`captured ${s.id}`)
}
await browser.close()
