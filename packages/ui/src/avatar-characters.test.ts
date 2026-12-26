import { describe, expect, it } from 'vitest'

import { pickCharacter } from './avatar-characters-parts'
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

// The colors and the parts a person notices.
function describeLook(personName: string) {
  const colors = pickAvatarColors(personName)
  const character = pickCharacter(personName)

  return [
    colors.ground,
    colors[character.headColor],
    character.headNumber,
    character.topperNumber,
    character.topperColor,
    character.glassesNumber,
    character.eyesNumber,
    character.mouthNumber,
  ].join(' ')
}

describe('characters', function testCharacters() {
  it('nearly never makes two of 200 people look alike', function compare() {
    const looks = twoHundredNames.map(describeLook)
    const differentLooks = new Set(looks)

    expect(twoHundredNames).toHaveLength(200)
    expect(differentLooks.size).toBeGreaterThanOrEqual(198)
  })

  it('ignores letter case and outer spaces', function compareSpellings() {
    expect(pickCharacter('  MAYA levin ')).toEqual(pickCharacter('Maya Levin'))
  })

  it('gives everybody nameless one quiet face', function compareNameless() {
    const namelessCharacter = pickCharacter('')

    expect(pickCharacter('   ')).toEqual(namelessCharacter)
    expect(namelessCharacter.glassesNumber).toBe(0)
    expect(namelessCharacter.hasEars).toBe(false)
  })
})
