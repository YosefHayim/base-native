import { describe, expect, test } from 'vitest'

import {
  countTicks,
  cutStrips,
  isShreddedWhenReleased,
  readFedLength,
  readPulledWay,
} from './shredder-rules'

const DOCUMENT_HEIGHT = 200

describe('feeding a document', () => {
  test('let go early it comes back, let go late it is shredded', () => {
    expect(isShreddedWhenReleased(80, DOCUMENT_HEIGHT)).toBe(false)
    expect(isShreddedWhenReleased(119, DOCUMENT_HEIGHT)).toBe(false)
    expect(isShreddedWhenReleased(120, DOCUMENT_HEIGHT)).toBe(true)
  })

  test('nothing is shredded before the document is measured', () => {
    expect(isShreddedWhenReleased(0, 0)).toBe(false)
  })

  test('the blades grip first, then the paper follows the finger', () => {
    const gripped = readFedLength(10, DOCUMENT_HEIGHT)
    const pulled = readFedLength(80, DOCUMENT_HEIGHT)
    const pulledFurther = readFedLength(110, DOCUMENT_HEIGHT)

    expect(gripped).toBeLessThan(10)
    expect(pulledFurther - pulled).toBe(30)
  })

  test('taken again half way in, it stays where it is', () => {
    for (const fedLength of [0, 3, 90]) {
      const pulledWay = readPulledWay(fedLength)

      expect(readFedLength(pulledWay, DOCUMENT_HEIGHT)).toBeCloseTo(fedLength)
    }
  })

  test('it goes neither past its own end nor up out of the machine', () => {
    expect(readFedLength(900, DOCUMENT_HEIGHT)).toBe(DOCUMENT_HEIGHT)
    expect(readFedLength(-50, DOCUMENT_HEIGHT)).toBe(0)
  })

  test('pulled back out, it is felt as often as on the way in', () => {
    expect(countTicks(DOCUMENT_HEIGHT, DOCUMENT_HEIGHT)).toBeGreaterThan(8)
    expect(countTicks(0, DOCUMENT_HEIGHT)).toBe(0)
  })
})

test('the strips are the whole document and nothing twice', () => {
  const strips = cutStrips(240)
  const totalWidth = strips.reduce(function addWidth(sum, strip) {
    return sum + strip.width
  }, 0)

  expect(totalWidth).toBeCloseTo(240)

  for (const [stripNumber, strip] of strips.entries()) {
    expect(strip.left).toBeCloseTo(stripNumber * strip.width)
  }
})
