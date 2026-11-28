import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Marker } from './marker'

async function rendersTheWords() {
  const view = await render(<Marker>New</Marker>)

  expect(view.getByText('New')).toBeTruthy()
}

async function drawsRulesForTheSeparator() {
  const view = await render(<Marker variant="separator">New</Marker>)
  const rules = view.root?.queryAll(function findRule(node) {
    return (
      node.type == 'View' &&
      node.props['accessible'] == false &&
      node.props['accessibilityRole'] == 'none'
    )
  })

  expect(view.getByText('New')).toBeTruthy()
  expect(rules).toHaveLength(2)
}

describe('Marker', function describeMarker() {
  test('renders the words', rendersTheWords)
  test('draws rules for the separator', drawsRulesForTheSeparator)
})
