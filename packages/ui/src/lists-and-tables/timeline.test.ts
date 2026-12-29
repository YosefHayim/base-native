import { describe, expect, test } from 'vitest'

import { isTimelineConnectorFilled } from './timeline'

function returnsFilledAfterADonePoint() {
  const isFilled = isTimelineConnectorFilled('done')

  expect(isFilled).toBe(true)
}

function returnsQuietAfterTheCurrentPoint() {
  const isFilled = isTimelineConnectorFilled('current')

  expect(isFilled).toBe(false)
}

function returnsQuietAfterAnUpcomingPoint() {
  const isFilled = isTimelineConnectorFilled('upcoming')

  expect(isFilled).toBe(false)
}

function describeIsTimelineConnectorFilled() {
  test(
    'returns a filled connector after a done point',
    returnsFilledAfterADonePoint,
  )
  test(
    'returns a quiet connector after the current point',
    returnsQuietAfterTheCurrentPoint,
  )
  test(
    'returns a quiet connector after an upcoming point',
    returnsQuietAfterAnUpcomingPoint,
  )
}

describe('isTimelineConnectorFilled', describeIsTimelineConnectorFilled)
