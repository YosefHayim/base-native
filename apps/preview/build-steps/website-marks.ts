import { fileURLToPath } from 'node:url'

import { BRAND_ICON_SVGS } from '../../../packages/ui/src/icons/brand-icon/svgs.ts'

export const marksFile = fileURLToPath(
  new URL('../src/docs/shell/website-marks.json', import.meta.url),
)

// The few brands that stand on every page. The kit keeps the drawings of 44
// brands in one file, and a visitor shouldn't wait for all of them.
const MARKS_ON_EVERY_PAGE: (keyof typeof BRAND_ICON_SVGS)[] = [
  'bun',
  'github',
  'npm',
  'pnpm',
  'yarn',
]

export function writeWebsiteMarks() {
  const marks = MARKS_ON_EVERY_PAGE.map(function readDrawing(name) {
    return [name, BRAND_ICON_SVGS[name].svg]
  })

  return `${JSON.stringify(Object.fromEntries(marks), null, 2)}\n`
}
