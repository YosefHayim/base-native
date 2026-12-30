import { drawHero } from './hero.mjs'
import { drawOneDesign } from './one-design.mjs'

const DRAWINGS = {
  hero: drawHero,
  'one-design': drawOneDesign,
}

// Every picture of the README, with its file name in .github/readme.
export function drawReadmePictures() {
  const pictures = []

  for (const [name, draw] of Object.entries(DRAWINGS)) {
    for (const layoutName of ['wide', 'phone']) {
      const svg = draw({ layoutName })

      pictures.push({ file: `${name}-${layoutName}.svg`, svg })
    }
  }

  return pictures
}
