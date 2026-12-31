import { describe, expect, test } from 'vitest'

import { readIconDefinition } from '../icon/registry'
import { downloadArrowShapes, downloadTrayShapes } from './split-shapes'

function joinsBackIntoTheStillDownload() {
  const [still] = readIconDefinition('download').shapes
  const parts = [...downloadArrowShapes, ...downloadTrayShapes]
  const paths = parts.map(function readPath(shape) {
    return shape.kind == 'path' && shape.d
  })

  expect(still).toMatchObject({ d: paths.join('') })
}

describe('moving download', function describeMovingDownload() {
  test('rests as the still icon', joinsBackIntoTheStillDownload)
})
