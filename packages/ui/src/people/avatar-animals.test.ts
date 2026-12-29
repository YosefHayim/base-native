import { describe, expect, it } from 'vitest'

import { ANIMALS, pickAnimalLook } from './avatar-animals-parts'
import { pickAvatarColors } from './avatar-drawing-colors'

const FIRST_NAMES = [
  'Maya',
  'Omar',
  'Elena',
  'Jonas',
  'Inês',
  'Noa',
  'דנה',
  'Li',
]
const LAST_NAMES = [
  'Levin',
  'Haddad',
  'Rossi',
  'Berg',
  'Costa',
  'Kim',
  'Reis',
  'Cohen',
  'Ito',
  'Novak',
  'Silva',
  'Khan',
  'Weber',
  'Dubois',
  'Mensah',
  'Petrov',
  'Garcia',
  'Smith',
  'Wang',
  'Sato',
  'Nagy',
  'Horvat',
  'Lopez',
  'Okafor',
  'Larsen',
]

const twoHundredNames = FIRST_NAMES.flatMap(function addLastNames(firstName) {
  return LAST_NAMES.map(function joinNames(lastName) {
    return `${firstName} ${lastName}`
  })
})

// The colors and the parts a person notices. Tilts and ears are too small.
function describeLook(personName: string) {
  const colors = pickAvatarColors(personName)
  const look = pickAnimalLook(personName)

  return [
    colors.ground,
    look.animal.name,
    look.coat,
    look.marking,
    look.eye.path,
    look.neckwear,
    look.hasGlasses,
  ].join(' ')
}

describe('animals', function testAnimals() {
  it('nearly never makes two of 200 people look alike', function compare() {
    const looks = twoHundredNames.map(describeLook)
    const differentLooks = new Set(looks)

    expect(twoHundredNames).toHaveLength(200)
    expect(differentLooks.size).toBeGreaterThanOrEqual(196)
  })

  it('shows every animal among 200 people', function findAnimals() {
    const shownAnimals = new Set(
      twoHundredNames.map(function toAnimalName(personName) {
        return pickAnimalLook(personName).animal.name
      }),
    )

    expect(shownAnimals.size).toBe(ANIMALS.length)
  })

  it('ignores letter case and outer spaces', function compareSpellings() {
    const look = pickAnimalLook('Maya Levin')

    expect(pickAnimalLook('  MAYA levin ')).toEqual(look)
  })

  it('gives everybody nameless one quiet animal', function compareNameless() {
    const namelessLook = pickAnimalLook('')

    expect(pickAnimalLook('   ')).toEqual(namelessLook)
    expect(namelessLook.marking).toBe('none')
    expect(namelessLook.hasGlasses).toBe(false)
  })
})
