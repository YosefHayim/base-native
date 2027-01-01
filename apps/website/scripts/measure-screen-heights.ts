// Run it after a screen changed: pnpm --filter website screen-heights
// It measures how tall the desktop window of each screen has to be and writes
// the numbers, so that the page draws each window at its height at once.
import { writeFileSync } from 'node:fs'

import { openBuiltSite } from '../build-steps/open-built-site.ts'
import {
  DESKTOP_WINDOW,
  measureWindowHeight,
  screenNames,
  WRITE_COMMAND,
  waitForScreen,
} from './screen-window.ts'

const HEIGHTS_FILE = new URL(
  '../src/docs/component-page/stage/screen-heights.json',
  import.meta.url,
)

const site = await openBuiltSite()
const heights: Record<string, number> = {}

for (const name of screenNames) {
  const page = await site.browser.newPage({ viewport: DESKTOP_WINDOW })

  try {
    await page.goto(`${site.address}/components/${name}?device=web`)
    await waitForScreen(page)
    heights[name] = await measureWindowHeight(page)
  } catch (error) {
    await site.close()

    throw new Error(
      `${name} got no height: its page shows no screen in a desktop window.`,
      { cause: error },
    )
  }

  console.log(name, heights[name])
  await page.close()
}

await site.close()

const written = {
  writtenBy: `${WRITE_COMMAND}. Don't edit it by hand.`,
  heights,
}

writeFileSync(HEIGHTS_FILE, `${JSON.stringify(written, null, 2)}\n`)
