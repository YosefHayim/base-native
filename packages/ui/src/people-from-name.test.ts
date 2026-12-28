import { describe, expect, test } from 'vitest'

import { describePerson } from './people-from-name'

const FIRST_NAMES = [
  'Maya',
  'Omar',
  'Harpreet',
  'Yossi',
  'נועם',
  'שרה',
  'فاطمة',
  'محمد',
  '李',
  '陳',
  'Ólafur',
  '',
]
const LAST_NAMES = [
  'Levin',
  'Haddad',
  'Singh',
  'Cohen',
  'כהן',
  'פרץ',
  'الزهراء',
  'حداد',
  '伟',
  '美玲',
  'Mensah',
  'Ito',
  'Novak',
  'Silva',
  '',
]

const manyNames = FIRST_NAMES.flatMap(function addLastNames(firstName) {
  return LAST_NAMES.map(function joinNames(lastName) {
    return `${firstName} ${lastName}`
  })
})
const people = manyNames.map(function describeByName(name) {
  return describePerson(name)
})

// The others are close to a skin tone, or grey.
const HAIR_COLORS_DARKER_THAN_SKIN = ['black', 'darkBrown']
const BALD_HAIRS = ['none', 'thinning']

function drawsTheSameFaceForTheSameName() {
  for (const name of manyNames) {
    expect(describePerson(name)).toEqual(describePerson(name))
  }

  expect(describePerson('  MAYA levin ')).toEqual(describePerson('Maya Levin'))
}

function guessesNothingFromAName() {
  for (const person of people) {
    expect(person.facialHair).toBe('none')
    expect(person.headCovering).toBe('none')
    expect(person.hasMakeup).toBe(false)
    expect(person.hasEarrings).toBe(false)
    expect(person.hasAgeLines).toBe(false)
    expect(HAIR_COLORS_DARKER_THAN_SKIN).toContain(person.hairColor)
    expect(BALD_HAIRS).not.toContain(person.hair)
  }
}

// Every script gets the same mix, so no origin has its own skin tone.
function givesEveryScriptManySkinTones() {
  const scripts = [
    ['Maya', 'Omar', 'Jonas', 'Inês', 'Kofi', 'Sven', 'Ana', 'Tom', 'Zoe'],
    ['נועם', 'שרה', 'יוסי', 'דנה', 'משה', 'רות', 'אורי', 'תמר', 'גיל'],
    ['فاطمة', 'محمد', 'ليلى', 'عمر', 'سارة', 'يوسف', 'نور', 'علي', 'هند'],
    ['李伟', '王芳', '张敏', '刘洋', '陈静', '杨帆', '赵磊', '黄丽', '周杰'],
  ]

  for (const names of scripts) {
    const skins = names.map(function readSkin(name) {
      return describePerson(name).skin
    })

    expect(new Set(skins).size).toBeGreaterThanOrEqual(3)
  }
}

function seldomGivesTwoPeopleOneFace() {
  const faces = people.map(function writeFace(person) {
    return JSON.stringify(person)
  })

  expect(manyNames).toHaveLength(180)
  expect(new Set(faces).size).toBeGreaterThanOrEqual(178)
}

function givesEverybodyNamelessOneFace() {
  const nameless = describePerson('')

  expect(describePerson('   ')).toEqual(nameless)
  expect(nameless.glasses).toBe('none')
}

function takesWhatTheAppKnows() {
  const known = { headCovering: 'headscarf', skin: 'ebony' } as const
  const described = describePerson('Maya Levin', known)

  expect(described).toEqual({ ...describePerson('Maya Levin'), ...known })
}

function describeFacesFromNames() {
  test('draws the same face for the same name', drawsTheSameFaceForTheSameName)
  test(
    'never guesses a beard, a head covering, makeup, baldness or age',
    guessesNothingFromAName,
  )
  test('gives every script many skin tones', givesEveryScriptManySkinTones)
  test('seldom gives two people one face', seldomGivesTwoPeopleOneFace)
  test('gives everybody nameless one quiet face', givesEverybodyNamelessOneFace)
  test('takes what the app knows over the name', takesWhatTheAppKnows)
}

describe('faces from names', describeFacesFromNames)
