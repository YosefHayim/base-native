import { writeWithComponentCount } from './catalogue'
import { componentGroups } from './component-groups'

const screenGroup = componentGroups.find(function holdsScreens({ id }) {
  return id == 'screens'
})

// Counted from the kit itself, so the page never shows an old number.
const componentCount = writeWithComponentCount('{count}')
const screenCount = String(screenGroup?.components.length ?? 0)

// Fills the counts into a text, so no number is typed there.
export function writeWithKitCounts(text: string): string {
  return text
    .replace('{components}', componentCount)
    .replace('{screens}', screenCount)
}
