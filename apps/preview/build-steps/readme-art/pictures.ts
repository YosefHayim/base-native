import { drawCompare } from './compare.ts'
import { drawHero } from './hero.ts'
import type { LayoutName } from './look.ts'
import { drawOneDesign } from './one-design.ts'

const LAYOUT_NAMES: LayoutName[] = ['wide', 'phone']

const DRAWINGS = {
  hero: drawHero,
  'one-design': drawOneDesign,
  compare: drawCompare,
}

// Every picture of the README, with its file name in .github/readme.
export function drawReadmePictures() {
  const pictures = []

  for (const [name, draw] of Object.entries(DRAWINGS)) {
    for (const layoutName of LAYOUT_NAMES) {
      const svg = draw({ layoutName })

      pictures.push({ file: `${name}-${layoutName}.svg`, svg })
    }
  }

  return pictures
}
