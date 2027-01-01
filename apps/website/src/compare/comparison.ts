import { componentGroups } from '@/docs/catalogue/component-groups'

import libraryFacts from './library-facts.json'
import { fillNumbers, readComparison } from './numbers'

export const comparison = readComparison(libraryFacts, componentGroups)

export function writeWithNumbers(text: string) {
  return fillNumbers(text, comparison.numbers)
}
