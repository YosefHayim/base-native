import { describe, expect, it } from 'vitest'

import {
  adviseSize,
  type GuideSize,
  listSuggestedSizes,
  type Measurements,
  readFirstMeasurement,
  readInOtherUnit,
  readPlaceInRange,
  readShownAmount,
  type SizeUnit,
  takeOtherUnit,
  toCentimeters,
  writeRange,
} from './size-guide-rules'
import { englishSizeGuideWords, writeAdvice } from './size-guide-words'

const measures = [
  { id: 'chest', label: 'Chest' },
  { id: 'waist', label: 'Waist' },
]

const sizes: GuideSize[] = [
  { id: 's', label: 'S', ranges: { chest: [86, 94], waist: [72, 80] } },
  { id: 'm', label: 'M', ranges: { chest: [94, 102], waist: [80, 88] } },
  { id: 'l', label: 'L', ranges: { chest: [104, 112], waist: [90, 98] } },
  { id: 'xl', label: 'XL', ranges: { chest: [112, 120] } },
]

function advise(measurements: Measurements, unit: SizeUnit = 'cm') {
  return adviseSize({ measures, sizes, measurements, unit })
}

function suggest(measurements: Measurements): string {
  const advice = advise(measurements)

  switch (advice.kind) {
    case 'fits':
      return advice.size.label

    case 'between':
      return `${advice.closer.label} or ${advice.looser.label}`

    case 'mixed':
      return `${advice.smallest.label} to ${advice.largest.label}`

    default:
      return advice.kind
  }
}

describe('the suggested size', function describeSuggestion() {
  it('is the size that every measure falls into', function fits() {
    expect(suggest({ chest: 98 })).toBe('M')
    expect(suggest({ chest: 98, waist: 84 })).toBe('M')
  })

  it('names both sizes on their shared edge and in a gap', function between() {
    expect(suggest({ chest: 94 })).toBe('S or M')
    expect(suggest({ chest: 103 })).toBe('M or L')
  })

  it('lets a second measure decide between two sizes', function decides() {
    expect(suggest({ chest: 94, waist: 84 })).toBe('M')
    expect(suggest({ chest: 94, waist: 76 })).toBe('S')
  })

  it('takes the largest when the measures point to different sizes', function mixed() {
    expect(suggest({ chest: 90, waist: 94 })).toBe('S to L')
    expect(suggest({ chest: 108, waist: 76 })).toBe('S to L')

    const [suggestedSize] = listSuggestedSizes(advise({ chest: 90, waist: 94 }))

    expect(suggestedSize?.label).toBe('L')
  })

  it('waits for a number, and ignores empty fields', function waits() {
    expect(suggest({})).toBe('no-measures')
    expect(suggest({ chest: null, waist: 84 })).toBe('M')
  })

  it('does not judge a number that is still being typed', function typing() {
    expect(suggest({ chest: 9 })).toBe('no-measures')
    expect(suggest({ chest: 9.8, waist: 84 })).toBe('M')
  })

  it('gives no size when one measure is not in the table', function outside() {
    expect(advise({ chest: 130, waist: 84 })).toMatchObject({
      kind: 'outside',
      side: 'above',
      limit: 120,
    })
    expect(advise({ chest: 80 })).toMatchObject({
      kind: 'outside',
      side: 'below',
      limit: 86,
    })
  })

  it('leaves out a size without a range for this measure', function noRange() {
    expect(advise({ waist: 99 })).toMatchObject({ kind: 'outside', limit: 98 })
    expect(suggest({ waist: 98 })).toBe('L')
  })

  it('ignores a measure that no size has', function unknownMeasure() {
    const advice = adviseSize({
      measures: [...measures, { id: 'neck', label: 'Neck' }],
      sizes,
      measurements: { neck: 40, waist: 84 },
      unit: 'cm',
    })

    expect(advice).toMatchObject({ kind: 'fits', size: { id: 'm' } })
  })

  it('takes the middle one where wide ranges lie over each other', function wide() {
    const looseSizes = [
      { id: '1', label: '1', ranges: { chest: [80, 100] } },
      { id: '2', label: '2', ranges: { chest: [85, 105] } },
      { id: '3', label: '3', ranges: { chest: [90, 110] } },
    ] as const
    const advice = adviseSize({
      measures,
      sizes: looseSizes,
      measurements: { chest: 95 },
      unit: 'cm',
    })

    expect(advice).toMatchObject({ kind: 'fits', size: { id: '2' } })
  })

  it('has nothing to say about an empty table', function emptyTable() {
    const advice = adviseSize({
      measures,
      sizes: [],
      measurements: { chest: 95 },
      unit: 'cm',
    })

    expect(advice.kind).toBe('no-measures')
  })
})

describe('centimeters and inches', function describeUnits() {
  it('never drift, however often one switches', function noDrift() {
    for (let tenths = 200; tenths <= 600; tenths += 1) {
      const inches = tenths / 10
      const kept = toCentimeters(inches, 'in')

      expect(readShownAmount(kept, 'in')).toBe(inches)
    }
  })

  it('notices 38 inches typed as centimeters, and the other way', function mixUp() {
    expect(advise({ chest: 38 }, 'cm')).toMatchObject({
      kind: 'other-unit',
      unit: 'in',
    })
    expect(advise({ chest: toCentimeters(98, 'in') }, 'in')).toMatchObject({
      kind: 'other-unit',
      unit: 'cm',
    })
  })

  it('keeps the typed number when the unit was wrong', function keepsNumber() {
    const centimeters = readInOtherUnit(38, 'cm')

    expect(readShownAmount(centimeters, 'in')).toBe(38)
    expect(suggest({ chest: centimeters })).toBe('M')
  })

  it('correct every field of somebody who mixed them up', function everyField() {
    const measurements = takeOtherUnit({
      sizes,
      measurements: { chest: 38, waist: 33, neck: 40 },
      unit: 'cm',
    })

    expect(measurements).toEqual({
      chest: toCentimeters(38, 'in'),
      waist: toCentimeters(33, 'in'),
      neck: 40,
    })
  })

  it('leave a measure that already fits the table', function keepsRightOne() {
    const measurements = takeOtherUnit({
      sizes,
      measurements: { chest: 38, waist: 84 },
      unit: 'cm',
    })

    expect(measurements).toEqual({ chest: toCentimeters(38, 'in'), waist: 84 })
  })

  it('take the limits as the table shows them', function shownLimits() {
    const feet: GuideSize[] = [
      { id: '40', label: '40', ranges: { chest: [25, 25.6] } },
      { id: '43', label: '43', ranges: { chest: [27, 27.6] } },
    ]

    function adviseInInches(inches: number) {
      return adviseSize({
        measures,
        sizes: feet,
        measurements: { chest: toCentimeters(inches, 'in') },
        unit: 'in',
      })
    }

    expect(adviseInInches(9.8)).toMatchObject({ size: { id: '40' } })
    expect(adviseInInches(10.9)).toMatchObject({ size: { id: '43' } })
    expect(adviseInInches(11)).toMatchObject({ kind: 'outside' })
  })

  it('write a range in the numbers of the country', function writesRanges() {
    const range = [90, 96] as const

    expect(writeRange({ range, unit: 'cm', locale: 'en-US' })).toBe('90–96')
    expect(writeRange({ range, unit: 'in', locale: 'en-US' })).toBe('35.4–37.8')
    expect(writeRange({ range, unit: 'in', locale: 'de-DE' })).toBe('35,4–37,8')
  })

  it('write a range without any room as one number', function oneNumber() {
    expect(
      writeRange({ range: [26.5, 26.5], unit: 'cm', locale: 'en-US' }),
    ).toBe('26.5')
  })
})

describe('the fields and marks', function describeFields() {
  it('start at the middle of the table and not at nothing', function starts() {
    const first = readFirstMeasurement({
      sizes,
      measureId: 'chest',
      unit: 'cm',
    })
    const inInches = readFirstMeasurement({
      sizes,
      measureId: 'chest',
      unit: 'in',
    })

    expect(first).toBe(108)
    expect(readShownAmount(inInches, 'in')).toBe(43)
  })

  it('show how near a measure is to the next size', function place() {
    expect(readPlaceInRange([94, 102], 94)).toBe(0)
    expect(readPlaceInRange([94, 102], 100)).toBe(0.75)
    expect(readPlaceInRange([26, 26], 26)).toBe(0.5)
    expect(readPlaceInRange([25, 25.6], 24.9)).toBe(0)
  })
})

describe('the sentence', function describeSentence() {
  function writeLine(measurements: Measurements, unit: SizeUnit = 'cm') {
    return writeAdvice({
      advice: advise(measurements, unit),
      unit,
      measurements,
      words: englishSizeGuideWords,
      locale: 'en-US',
    }).line
  }

  it('says where the table ends, in the unit that is shown', function ends() {
    expect(writeLine({ chest: 130 })).toBe(
      'Chest ends at 120 cm here. Yours is 130.',
    )
    expect(writeLine({ chest: 130 }, 'in')).toBe(
      'Chest ends at 47.2 inches here. Yours is 51.2.',
    )
  })

  it('asks about the other unit in whole words', function asks() {
    expect(writeLine({ chest: 40 })).toBe(
      '40 inches would fit this table and 40 cm would not.',
    )
  })

  it('says how each of two sizes would sit', function sits() {
    expect(writeLine({ chest: 103 })).toBe('M sits closer and L sits looser.')
  })
})
