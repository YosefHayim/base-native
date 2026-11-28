import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { RatingStars } from './rating-stars'

async function drawsFiveStars() {
  const view = await render(<RatingStars value={5} />)
  const paths = view.root?.queryAll(function findPath(node) {
    return node.type == 'Path'
  })

  expect(paths).toHaveLength(5)
}

async function clipsAPartialStar() {
  const full = await render(<RatingStars value={5} />)
  const fullClips = full.root?.queryAll(function findClipPath(node) {
    return node.type == 'ClipPath'
  })
  const partial = await render(<RatingStars value={2.5} />)
  const partialClips = partial.root?.queryAll(function findClipPath(node) {
    return node.type == 'ClipPath'
  })
  const clipRects = partial.root?.queryAll(function findRect(node) {
    return node.type == 'Rect'
  })

  expect(fullClips).toHaveLength(0)
  expect(partialClips).toHaveLength(1)
  expect(clipRects?.[0]?.props.width).toBe(10)
}

describe('RatingStars', function describeRatingStars() {
  test('draws five stars', drawsFiveStars)
  test('clips a partial star', clipsAPartialStar)
})
