import { describe, expect, test } from 'vitest'

import { readBoxSpan as readChartSpan } from './chart'
import { readBoxSpan as readPieSpan } from './pie-chart'
import { readBoxSpan as readRadarSpan } from './radar-chart'

const widest = 312
const spanReaders = [readChartSpan, readPieSpan, readRadarSpan]

function capsAChartWithPaddingOnly() {
  for (const readSpan of spanReaders) {
    const boxSpan = readSpan({ padding: 16 }, widest)

    expect(boxSpan).toEqual({ maxWidth: widest })
  }
}

function leavesAChartWithItsOwnWidthUncapped() {
  for (const readSpan of spanReaders) {
    const boxSpan = readSpan({ width: 400 }, widest)

    expect(boxSpan).toBeNull()
  }
}

describe('chart frames', function chartFrames() {
  test(
    'a chart without its own width stops at its widest',
    capsAChartWithPaddingOnly,
  )
  test(
    'a chart keeps the width the user gave it',
    leavesAChartWithItsOwnWidthUncapped,
  )
})
