import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'
import { RatingBadge } from './rating-badge'
import { theme } from './theme'

async function rendersTheRatingCopy() {
  const view = await render(
    <RatingBadge
      subtitle="Based on 120 reviews"
      title="Top rated"
      value={4.5}
    />,
  )

  expect(view.getByText('Top rated')).toBeTruthy()
  expect(view.getByText('Based on 120 reviews')).toBeTruthy()
}

async function tintsTheWreathForTheLightTone() {
  const view = await render(
    <RatingBadge
      subtitle="Based on 120 reviews"
      title="Top rated"
      tone="light"
      value={4.5}
    />,
  )
  const leaves = view.root?.queryAll(function findLeaf(node) {
    return node.type == 'Path' && node.props['fill'] == theme.background
  })

  expect(leaves?.length).toBeGreaterThan(0)
}

describe('RatingBadge', function describeRatingBadge() {
  test('renders the rating copy', rendersTheRatingCopy)
  test('tints the wreath for the light tone', tintsTheWreathForTheLightTone)
})
