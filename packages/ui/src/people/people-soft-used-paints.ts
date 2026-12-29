import { HAIR_OUTLINES } from './people-soft-hair'
import type { PaintName } from './people-soft-paints'
import type { Detail } from './people-soft-parts'
import type { SoftPerson } from './people-soft-person'

const PAINTS_OF_EVERY_FACE: readonly PaintName[] = [
  'backdrop',
  'neck',
  'neckShade',
  'cloth',
  'skin',
  'skinShade',
  'glow',
  'dusk',
  'blush',
  'eyeWhite',
  'upperLip',
  'lowerLip',
  'faceOnly',
  'eyesOnly',
]

const PAINTS_OF_A_LARGE_PORTRAIT: readonly PaintName[] = [
  'clothEdge',
  'bounce',
  'iris',
]

// The paints that the whole drawing of this person uses, and no other.
export function listUsedPaints(
  person: SoftPerson,
  detail: Detail,
): PaintName[] {
  const { beard, cover } = person
  const hair = HAIR_OUTLINES[person.hairStyle]
  const used = [...PAINTS_OF_EVERY_FACE]

  if (hasVisibleEars(person)) {
    used.push('ear')
  }

  if (cover != 'none') {
    used.push('cover')
  }

  if (hair.back != null && cover != 'hijab') {
    used.push('hairBack')
  }

  if (hair.front != null) {
    used.push('hair')
  }

  // In a large portrait it lies on the brows too.
  if (hair.sheen != null || detail == 'all') {
    used.push('hairSheen')
  }

  if (beard == 'stubble') {
    used.push('stubble')
  }

  if (beard != 'stubble' && beard != 'none') {
    used.push('beard')
  }

  if (detail == 'all') {
    used.push(...PAINTS_OF_A_LARGE_PORTRAIT)
  }

  return used
}

export function hasVisibleEars(person: SoftPerson): boolean {
  if (person.cover == 'hijab') {
    return false
  }

  return HAIR_OUTLINES[person.hairStyle].hidesEars == false
}
