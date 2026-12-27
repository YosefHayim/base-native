import { describe, expect, test } from 'vitest'

import { createDesign, joinDesigns } from './design'

function keepsTheLookOfToday() {
  const { light } = createDesign()

  expect(light.font).toBeNull()
  expect(light.motion).toEqual({
    entrance: 'rise',
    numbers: null,
    selection: 'liquid',
    speed: 'normal',
  })
  expect(light.panelShadow).toBe(
    '0 12px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)',
  )
  expect(light.dialogShadow).toBe('0 24px 64px rgba(0, 0, 0, 0.2)')
  expect(light.sheetShadow).toBe('0 0 48px rgba(0, 0, 0, 0.16)')
}

function sharesOneChoiceWithEveryPage() {
  const appDesign = createDesign({
    font: 'Inter',
    shadows: 'deep',
    motion: { numbers: 'roll' },
  })

  for (const design of [appDesign.light, appDesign.dark, appDesign.page]) {
    expect(design.font).toBe('Inter')
    expect(design.motion.numbers).toBe('roll')
    expect(design.motion.entrance).toBe('rise')
    expect(design.panelShadow).not.toBe(createDesign().light.panelShadow)
  }
}

// The word none next to another shadow makes a browser drop both.
function leavesTheOtherShadowAlone() {
  const { light } = createDesign({ shadows: 'none' })

  expect(light.panelShadow).toBe('0 0 0 rgba(0, 0, 0, 0)')
  expect(light.dialogShadow).toBe(light.panelShadow)
  expect(light.sheetShadow).toBe(light.panelShadow)
}

function takesOverTheRest() {
  const appDesign = createDesign({
    brand: '#2563eb',
    corners: 'round',
    font: 'Inter',
    motion: { entrance: 'pop', selection: 'classic', speed: 'calm' },
  })
  const partDesign = createDesign({
    corners: 'square',
    motion: { speed: 'quick' },
  })

  const { light } = joinDesigns(appDesign, partDesign)

  expect(light.radiusMedium).toBe(0)
  expect(light.motion.speed).toBe('quick')
  expect(light.primary).toBe('#2563eb')
  expect(light.font).toBe('Inter')
  expect(light.motion.entrance).toBe('pop')
  expect(light.motion.selection).toBe('classic')
}

function paintsAnotherBrandClean() {
  const appDesign = createDesign({
    brand: '#2563eb',
    light: { primary: '#123456' },
  })
  const partnerDesign = createDesign({ brand: '#9f1239' })

  expect(joinDesigns(appDesign, partnerDesign).light.primary).toBe('#9f1239')
}

function keepsOneSetOfStyles() {
  const appDesign = createDesign({ corners: 'round' })
  const partDesign = createDesign({ density: 'compact' })

  expect(joinDesigns(appDesign, partDesign)).toBe(
    joinDesigns(appDesign, partDesign),
  )
  expect(joinDesigns(createDesign(), partDesign)).toBe(partDesign)
}

describe('the choices of a design', function describeChoices() {
  test('an app that chose nothing looks as before', keepsTheLookOfToday)
  test('light, dark and the web page share them', sharesOneChoiceWithEveryPage)
  test('no shadow can stand next to another one', leavesTheOtherShadowAlone)
  test('a design inside another one takes over the rest', takesOverTheRest)
  test(
    'another brand inside is not covered by the button color outside',
    paintsAnotherBrandClean,
  )
  test('the same two designs join only once', keepsOneSetOfStyles)
})
