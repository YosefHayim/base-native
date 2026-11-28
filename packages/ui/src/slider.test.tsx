import { render } from '@testing-library/react-native'
import { StyleSheet } from 'react-native'
import { describe, expect, test } from 'vitest'

import { Slider } from './slider'
import { theme } from './theme'

interface RenderedNode {
  props?: Record<string, unknown>
  children?: RenderedNode[] | null
}

function findThumbs(node: RenderedNode | null, found: RenderedNode[]) {
  if (node == null) {
    return found
  }

  if (node.props?.accessibilityRole == 'adjustable') {
    found.push(node)
  }

  const children = node.children ?? []

  for (const child of children) {
    findThumbs(child, found)
  }

  return found
}

function hasOpacity(node: RenderedNode | null): boolean {
  if (node == null) {
    return false
  }

  const style = StyleSheet.flatten(node.props?.style) as Record<string, unknown>

  if (style.opacity == theme.disabledOpacity) {
    return true
  }

  const children = node.children ?? []

  return children.some(function checkChild(child) {
    return hasOpacity(child)
  })
}

function readTree(view: { toJSON(): unknown }) {
  return view.toJSON() as unknown as RenderedNode
}

async function showsTheGivenThumb() {
  const view = await render(
    <Slider entrance="none" defaultValue={[25]} max={100} min={0} />,
  )

  const thumbs = findThumbs(readTree(view), [])

  expect(thumbs).toHaveLength(1)
  expect(thumbs[0].props?.accessibilityValue).toEqual({
    min: 0,
    max: 100,
    now: 25,
  })
}

async function showsBothRangeThumbs() {
  const view = await render(
    <Slider entrance="none" defaultValue={[20, 80]} max={100} min={0} />,
  )

  const thumbs = findThumbs(readTree(view), [])

  expect(thumbs).toHaveLength(2)
  expect(thumbs[1].props?.accessibilityValue).toEqual({
    min: 0,
    max: 100,
    now: 80,
  })
}

async function reportsTheDisabledState() {
  const view = await render(
    <Slider disabled entrance="none" defaultValue={[40]} />,
  )

  expect(hasOpacity(readTree(view))).toBe(true)
}

describe('Slider', function describeSlider() {
  test('shows the given thumb', showsTheGivenThumb)
  test('shows both range thumbs', showsBothRangeThumbs)
  test('reports the disabled state', reportsTheDisabledState)
})
