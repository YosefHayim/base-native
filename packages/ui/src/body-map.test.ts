import { describe, expect, it } from 'vitest'

import { BODY_AREAS, findBodyArea } from './body-map-areas'
import { raiseLevel, readLevel } from './body-map-levels'
import { englishBodyMapWords } from './body-map-words'

describe('finding the touched area', function describeFinding() {
  it("takes left and right as the person's own on both sides", function checkOwnSides() {
    expect(findBodyArea('front', [37, 535])).toBe('left-knee')
    expect(findBodyArea('front', [-37, 535])).toBe('right-knee')
    expect(findBodyArea('back', [37, 535])).toBe('right-knee')
    expect(findBodyArea('back', [-37, 535])).toBe('left-knee')
  })

  it('names the same place differently on the front and the back', function checkSides() {
    expect(findBodyArea('front', [0, 280])).toBe('belly')
    expect(findBodyArea('back', [0, 300])).toBe('lower-back')
  })

  it('touches nothing beside the body', function checkOutside() {
    expect(findBodyArea('front', [150, 60])).toBeUndefined()
    expect(findBodyArea('front', [120, 600])).toBeUndefined()
  })

  it('puts every button inside the area it stands for', function checkMiddles() {
    for (const area of BODY_AREAS.front) {
      expect(findBodyArea('front', area.middle)).toBe(area.id)
    }

    for (const area of BODY_AREAS.back) {
      expect(findBodyArea('back', area.middle)).toBe(area.id)
    }
  })
})

describe('marking an area', function describeMarking() {
  it('gets stronger with each press and is cleared after the strongest', function checkSteps() {
    const light = raiseLevel({ value: {}, areaId: 'neck', levels: 2 })
    const strong = raiseLevel({ value: light, areaId: 'neck', levels: 2 })
    const cleared = raiseLevel({ value: strong, areaId: 'neck', levels: 2 })

    expect(light).toEqual({ neck: 1 })
    expect(strong).toEqual({ neck: 2 })
    expect(cleared).toEqual({})
  })

  it('leaves the other areas as they are', function checkOthers() {
    const value = { 'left-knee': 3 }
    const nextValue = raiseLevel({ value, areaId: 'belly', levels: 3 })

    expect(nextValue).toEqual({ 'left-knee': 3, belly: 1 })
  })

  it('never shows more than the strongest level or less than none', function checkLimits() {
    const value = { neck: 3, belly: -2 }

    expect(readLevel({ value, areaId: 'neck', levels: 1 })).toBe(1)
    expect(readLevel({ value, areaId: 'belly', levels: 3 })).toBe(0)
  })
})

describe('naming an area', function describeNaming() {
  it('writes the id as words', function checkName() {
    expect(englishBodyMapWords.areaName('left-upper-arm')).toBe(
      'Left upper arm',
    )
  })
})
