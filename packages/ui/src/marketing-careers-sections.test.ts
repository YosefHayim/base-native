import { describe, expect, test } from 'vitest'

import {
  groupOpeningsByDepartment,
  isBrandVariant,
  type CareersOpening,
  type CareersOpeningGroup,
  type MarketingCareersVariant,
} from './marketing-careers-sections'

const DESIGN = 'Design'
const ENGINEERING = 'Engineering'

function makeOpening(id: string, department: string): CareersOpening {
  return {
    id,
    title: id,
    department,
    location: 'Remote',
    commitment: 'Full time',
  }
}

function readDepartment(group: CareersOpeningGroup) {
  return group.department
}

function readId(opening: CareersOpening) {
  return opening.id
}

function keepsDepartmentsInFirstSeenOrder() {
  const groups = groupOpeningsByDepartment([
    makeOpening('one', DESIGN),
    makeOpening('two', ENGINEERING),
    makeOpening('three', DESIGN),
  ])

  expect(groups.map(readDepartment)).toEqual([DESIGN, ENGINEERING])
}

function keepsEveryOpeningWithItsDepartment() {
  const groups = groupOpeningsByDepartment([
    makeOpening('one', DESIGN),
    makeOpening('two', ENGINEERING),
    makeOpening('three', DESIGN),
  ])
  const designGroup = groups[0]

  expect(designGroup?.openings.map(readId)).toEqual(['one', 'three'])
  expect(designGroup?.department).toBe(DESIGN)
}

function returnsNoGroupsForAnEmptyList() {
  expect(groupOpeningsByDepartment([])).toEqual([])
}

function recognizesBrandVariants() {
  const variants: readonly MarketingCareersVariant[] = [
    'simpleBrand01',
    'simpleBrand02',
    'simpleBrand03',
    'simpleBrand04',
  ]

  const answers = variants.map(isBrandVariant)

  expect(answers).toEqual([true, true, true, true])
}

function recognizesPlainVariants() {
  const variants: readonly MarketingCareersVariant[] = [
    'simple01',
    'simple02',
    'simple03',
    'simple04',
    'card01',
    'card02',
    'card03',
    'card04',
  ]

  const answers = variants.map(isBrandVariant)

  const expected = [false, false, false, false, false, false, false, false]

  expect(answers).toEqual(expected)
}

function describeGroupOpeningsByDepartment() {
  test(
    'keeps departments in the order they first appear',
    keepsDepartmentsInFirstSeenOrder,
  )
  test(
    'keeps every opening with its own department',
    keepsEveryOpeningWithItsDepartment,
  )
  test('returns no groups for an empty list', returnsNoGroupsForAnEmptyList)
}

function describeIsBrandVariant() {
  test('recognizes the four brand designs', recognizesBrandVariants)
  test('recognizes the eight plain designs', recognizesPlainVariants)
}

describe('groupOpeningsByDepartment', describeGroupOpeningsByDepartment)
describe('isBrandVariant', describeIsBrandVariant)
