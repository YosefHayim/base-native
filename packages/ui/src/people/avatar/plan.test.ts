import { describe, expect, test } from 'vitest'

import { readContrast } from '../../design/brand-colors'
import type { PlanState } from '../people-look'
import { canStandOnCurve, fitCurvedWord } from '../plan-eclipse/curved-word'
import { fitsOnPicture } from '../plan-label/word-width'
import { planSeals } from '../plan-mark/seals'
import { findShownPlan, sayPlan, writePlanLabel } from './plan'
import { pickReadableInk, planColors } from './plan-colors'
import { pickPlanPattern, planPatterns } from './shown-plan'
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

test('the four plans of an app get four different drawings', function differsByPlan() {
  const names = ['Plus', 'Pro', 'Team', 'Business']
  const patterns = names.map(function pickOne(name) {
    return pickPlanPattern(name, { names })
  })

  expect(new Set(patterns).size).toBe(names.length)
})

test('a plan that is missing in the list still gets a drawing', function drawsUnknownPlan() {
  expect(pickPlanPattern('Pro', {})).toBe('rays')
  expect(pickPlanPattern('Pro', { names: ['Plus'] })).toBe('rays')
})

test('no two small marks have the same outline, so nobody needs the color', function differsByShape() {
  const outlines = planPatterns.map(function readOutline(pattern) {
    return planSeals[pattern].outline
  })

  expect(new Set(outlines).size).toBe(planPatterns.length)
})

test.each([...Object.values(planColors), '#fde047', '#111827'])(
  'what is written on the color %s can be read',
  function readsTheLabel(planColor) {
    const contrast = readContrast(pickReadableInk(planColor), planColor)

    expect(contrast).toBeGreaterThanOrEqual(4.5)
  },
)

describe('a label', function aLabel() {
  const smallPicture = { fontSize: 8, sidePadding: 4, avatarSide: 32 }
  const largePicture = { fontSize: 13, sidePadding: 7, avatarSide: 80 }

  test('writes the plan when it is no wider than the picture', function writesPlan() {
    expect(fitsOnPicture({ ...smallPicture, label: 'Team' })).toBe(true)
    expect(fitsOnPicture({ ...largePicture, label: 'Business' })).toBe(true)
  })

  test('gives way to the mark before it covers the next person', function givesWay() {
    expect(fitsOnPicture({ ...smallPicture, label: 'Business' })).toBe(false)
    expect(fitsOnPicture({ ...largePicture, label: 'Professional' })).toBe(
      false,
    )
  })
})

describe('the plan on the curve of an eclipse', function onTheCurve() {
  const curve = { letterSize: 6, curveRadius: 45 }

  test('stays whole when it is short', function keepsShortWord() {
    const { shownWord } = fitCurvedWord({ ...curve, word: 'BUSINESS' })

    expect(shownWord).toBe('BUSINESS')
  })

  test('is cut off before it runs around the picture', function cutsLongWord() {
    const { shownWord, halfTurn } = fitCurvedWord({
      ...curve,
      word: 'PROFESSIONAL TEACHER OF THE YEAR',
    })

    expect(shownWord.endsWith('…')).toBe(true)
    expect(halfTurn).toBeLessThan(Math.PI / 2)
  })

  test('is left out in Hebrew and Arabic, where it would read wrong', function leavesOut() {
    expect(canStandOnCurve('PRO')).toBe(true)
    expect(canStandOnCurve('מקצועי')).toBe(false)
    expect(canStandOnCurve('محترف')).toBe(false)
  })
})
