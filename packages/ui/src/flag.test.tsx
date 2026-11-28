import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Flag } from './flag'

async function drawsAKnownFlag() {
  const view = await render(<Flag code="AD" entrance="none" />)
  const node = view.container.queryAll(isSvgXml)[0]

  expect(node.props.width).toBe(30)
  expect(node.props.height).toBe(20)
}

async function drawsNothingForAnUnknownCode() {
  const view = await render(<Flag code="ZZ" entrance="none" />)

  expect(view.container.queryAll(isSvgXml)).toHaveLength(0)
}

describe('Flag', function describeFlag() {
  test('draws a known flag', drawsAKnownFlag)
  test('draws nothing for an unknown code', drawsNothingForAnUnknownCode)
})

function isSvgXml(instance: { type: string }) {
  return instance.type == 'SvgXml'
}
