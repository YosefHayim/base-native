import { componentGroups } from '../../src/docs/catalogue/component-groups.ts'
import { drawHero } from './hero.mjs'
import { drawOneDesign } from './one-design.mjs'
import { drawOneFile } from './one-file.mjs'

const DRAWINGS = {
  hero: drawHero,
  'one-file': drawOneFile,
  'one-design': drawOneDesign,
}

// Every picture of the README, with its file name in .github/readme.
export function drawReadmePictures() {
  const componentCount = componentGroups.flatMap(function listPages(group) {
    return group.components
  }).length
  const pictures = []

  for (const [name, draw] of Object.entries(DRAWINGS)) {
    for (const layoutName of ['wide', 'phone']) {
      for (const themeName of ['light', 'dark']) {
        const svg = draw({ themeName, layoutName, componentCount })

        pictures.push({
          file: `${name}-${layoutName}-${themeName}.svg`,
          svg,
        })
      }
    }
  }

  return pictures
}
