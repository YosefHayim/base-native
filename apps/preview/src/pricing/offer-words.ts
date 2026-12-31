import words from '@/copy/pricing.json'
import { writeFacts } from '@/legal/facts'

export const businessParts = words.shelf.groups.flatMap(
  function listParts(group) {
    return group.parts
  },
)

const businessCount = businessParts.length
const pieceCount = words.pieces.list.length
const paidCount = businessCount + pieceCount

// Fills the price and the counts into a text, so no number is typed there.
export function writeOffer(text: string) {
  const withFacts = writeFacts(text)

  return withFacts
    .replaceAll('{businessCount}', String(businessCount))
    .replaceAll('{pieceCount}', String(pieceCount))
    .replaceAll('{paidCount}', String(paidCount))
}
