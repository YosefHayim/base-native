import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

// The website while it runs, such as http://localhost:8090
const website = process.argv[2]

const picturesFolder = new URL('../../../.github/readme/', import.meta.url)

const ROOM_AROUND = 52
const PICTURE_WIDTH = 900

// From the checkout screen to the video call, without their neighbors.
async function measureParts(page) {
  const parts = page.locator('[data-room="day"]').first()
  const first = parts.getByRole('button', { name: 'Checkout screen' }).first()
  const last = parts.getByRole('button', { name: 'Call screen' }).first()
  const firstBox = await first.boundingBox()
  const lastBox = await last.boundingBox()

  return {
    x: firstBox.x - ROOM_AROUND,
    y: firstBox.y - ROOM_AROUND,
    width: lastBox.x + lastBox.width - firstBox.x + 2 * ROOM_AROUND,
    height: firstBox.height + 2 * ROOM_AROUND,
  }
}

async function takeParts(browser, theme) {
  const page = await browser.newPage({
    viewport: { width: 1900, height: 1200 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })

  await page.goto(website)

  const toDark = page.getByRole('button', { name: 'Change to dark' })
  await toDark.waitFor()

  if (theme == 'dark') {
    await toDark.click()
    await page.getByRole('button', { name: 'Change to light' }).waitFor()
  }

  // On the page the phones stand on the edge. A picture has room below them.
  await page.addStyleTag({
    content: `[data-room='day'] { padding-bottom: ${ROOM_AROUND}px }`,
  })

  // Every part and picture has its own script or file.
  await page.waitForLoadState('networkidle')
  const clip = await measureParts(page)

  return page.screenshot({ clip })
}

// GitHub allows no styles, so the round corners are part of the picture.
async function saveWithRoundCorners(browser, { parts, theme }) {
  const page = await browser.newPage({ deviceScaleFactor: 2 })
  const source = `data:image/png;base64,${parts.toString('base64')}`

  await page.setContent(
    `<img src="${source}" style="width: ${PICTURE_WIDTH}px; border-radius: 16px">`,
  )
  await page.locator('img').screenshot({
    path: fileURLToPath(new URL(`components-${theme}.png`, picturesFolder)),
    omitBackground: true,
  })
}

const browser = await chromium.launch()

for (const theme of ['light', 'dark']) {
  const parts = await takeParts(browser, theme)

  await saveWithRoundCorners(browser, { parts, theme })
}

await browser.close()
