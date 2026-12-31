import { describe, expect, test } from 'vitest'

import { readContrast } from '../../design/brand-colors'
import {
  findShownPlan,
  type PlanState,
  pickPlanForm,
  sayPlan,
  writePlanLabel,
} from './plan'
import { pickReadableInk, planDrawings, planShapes } from './plan-shapes'
import { englishAvatarWords } from './words'

interface Looking {
  plan?: string | undefined
  planState?: PlanState
  ownPicture?: boolean
  isInGroup?: boolean
}

function lookAt({
  plan = 'Pro',
  planState = 'active',
  ownPicture = false,
  isInGroup = false,
}: Looking) {
  return findShownPlan({ plan, planState, ownPicture, isInGroup })
}

describe('other people', function otherPeople() {
  test('see an active plan', function seeActive() {
    expect(lookAt({})).toEqual({ name: 'Pro', state: 'active' })
  })

  test('see a plan that a team pays like any other plan', function seeNoTeam() {
    expect(lookAt({ planState: 'team' })).toEqual({
      name: 'Pro',
      state: 'active',
    })
  })

  test.each(['trial', 'paymentFailed', 'ended'] as const)(
    'see nothing of a plan in the state %s',
    function seeNothing(planState) {
      expect(lookAt({ planState })).toBeUndefined()
    },
  )
})

describe('on their own picture people', function onOwnPicture() {
  test.each([
    { planState: 'active', label: 'Pro', spoken: 'Pro' },
    { planState: 'team', label: 'Pro', spoken: 'Pro, paid by your team' },
    { planState: 'trial', label: 'Trial', spoken: 'Pro trial' },
    {
      planState: 'paymentFailed',
      label: 'Unpaid',
      spoken: 'Pro, payment failed',
    },
    { planState: 'ended', label: 'Ended', spoken: 'Pro, ended' },
  ] as const)(
    'read "$label" and hear "$spoken" for the state $planState',
    function readAndHear({ planState, label, spoken }) {
      const shownPlan = lookAt({ planState, ownPicture: true })

      if (shownPlan == null) {
        throw new Error('The owner sees nothing.')
      }

      expect(writePlanLabel(shownPlan, englishAvatarWords)).toBe(label)
      expect(sayPlan(shownPlan, englishAvatarWords)).toBe(spoken)
    },
  )
})

test('a plan that the app does not know yet shows nothing', function waitsForThePlan() {
  const unknownPlan = findShownPlan({
    plan: undefined,
    planState: 'active',
    ownPicture: true,
    isInGroup: false,
  })

  expect(unknownPlan).toBeUndefined()
  expect(lookAt({ plan: '' })).toBeUndefined()
})

test('a group of avatars shows no plan', function hidesInGroup() {
  expect(lookAt({ isInGroup: true, ownPicture: true })).toBeUndefined()
})

test('the smallest avatar shows a mark in place of a word', function swapsTheLabel() {
  expect(pickPlanForm('label', 'sm')).toBe('mark')
  expect(pickPlanForm('ring', 'sm')).toBe('ring')
  expect(pickPlanForm('label', 'md')).toBe('label')
})

test('no two plans have the same outline, so nobody needs the color', function differsByShape() {
  const outlines = planShapes.map(function readOutline(planShape) {
    return planDrawings[planShape].outline
  })

  expect(new Set(outlines).size).toBe(planShapes.length)
})

test.each([
  ...planShapes.map(function readColor(planShape) {
    return planDrawings[planShape].color
  }),
  '#fde047',
  '#111827',
])('the word on a label in %s can be read', function readsTheLabel(planColor) {
  const contrast = readContrast(pickReadableInk(planColor).ink, planColor)

  expect(contrast).toBeGreaterThanOrEqual(4.5)
})
