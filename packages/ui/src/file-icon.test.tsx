import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { FileIcon } from './file-icon'

async function drawsAKnownFileKind() {
  const view = await render(
    <FileIcon entrance="none" height={32} kind="code" width={24} />,
  )
  const node = view.container.queryAll(isSvgXml)[0]

  expect(node.props.width).toBe(24)
  expect(node.props.height).toBe(32)
}

async function drawsNothingForAnUnknownKind() {
  const view = await render(<FileIcon entrance="none" kind="unknown" />)

  expect(view.container.queryAll(isSvgXml)).toHaveLength(0)
}

describe('FileIcon', function describeFileIcon() {
  test('draws a known file kind', drawsAKnownFileKind)
  test('draws nothing for an unknown kind', drawsNothingForAnUnknownKind)
})

function isSvgXml(instance: { type: string }) {
  return instance.type == 'SvgXml'
}
