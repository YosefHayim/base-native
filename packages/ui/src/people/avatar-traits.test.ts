import { describe, expect, test } from 'vitest'

import { pickTrait, readTraitShare } from './avatar-traits'

const FIRST_NAMES = [
  'Maya',
  'Omar',
  'Elena',
  'Jonas',
  'Inês',
  'Noa',
  'Tomás',
  'Yuki',
  'Amara',
  'דנה',
  '美咲',
  'Олег',
  'Ana',
  'Ane',
  'Ani',
]
const LAST_NAMES = [
  'Levin',
  'Haddad',
  'Rossi',
  'Berg',
  'Costa',
  'Kim',
  'Okafor',
  'Silva',
  'Novak',
  'Reis',
  'Lund',
  'Lunt',
  'Moreau',
  'Tanaka',
]

const people = FIRST_NAMES.flatMap(function addLastNames(firstName) {
  return LAST_NAMES.map(function joinNames(lastName) {
    return `${firstName} ${lastName}`
  })
})

function countChoices(trait: string, choiceCount: number) {
  const counts = new Array<number>(choiceCount).fill(0)

  for (const personName of people) {
    const choice = pickTrait({ personName, trait, choiceCount })

    counts[choice] = (counts[choice] ?? 0) + 1
  }

  return counts
}

function looksTheSameEveryTime() {
  expect(readTraitShare('Maya Levin', 'hair')).toBe(
    readTraitShare('  maya LEVIN ', 'hair'),
  )
  expect(readTraitShare('Ine\u0302s', 'hair')).toBe(
    readTraitShare('Inês', 'hair'),
  )
}

function sharesTheChoicesFairly() {
  const fairCount = people.length / 8

  for (const count of countChoices('hair', 8)) {
    expect(count).toBeGreaterThan(fairCount * 0.5)
    expect(count).toBeLessThan(fairCount * 1.6)
  }
}

function keepsTraitsApart() {
  const looks = people.map(function describeLook(personName) {
    const hair = pickTrait({ personName, trait: 'hair', choiceCount: 8 })
    const eyes = pickTrait({ personName, trait: 'eyes', choiceCount: 8 })

    return `${hair} ${eyes}`
  })
  const differentLooks = new Set(looks)

  // By pure chance about 61 of the 64 pairs come up for 210 people.
  expect(differentLooks.size).toBeGreaterThan(50)
}

function answersWithoutAName() {
  const choice = pickTrait({ personName: '', trait: 'hair', choiceCount: 8 })

  expect(choice).toBeGreaterThanOrEqual(0)
  expect(choice).toBeLessThan(8)
}

describe('what a name looks like', function describeTraits() {
  test('the same person looks the same every time', looksTheSameEveryTime)
  test('every choice is used about as often', sharesTheChoicesFairly)
  test('one trait does not decide another', keepsTraitsApart)
  test('someone without a name also gets a look', answersWithoutAName)
})
