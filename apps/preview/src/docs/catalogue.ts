import { componentGroups } from './component-groups'

export const catalogueEntries = componentGroups.flatMap(
  function listComponents(group) {
    return group.components
  },
)

const componentCount = String(catalogueEntries.length)

// Fills the {count} in a sentence of the copy.
export function writeWithComponentCount(sentence: string): string {
  return sentence.replace('{count}', componentCount)
}
