import { isValidElement, type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { expect, test, vi } from 'vitest'

const NOTE = '## Planting day\nSaturday, from **10:00**\n\n- gloves\n> said'

vi.mock('./share', function shareNote() {
  return {
    useEditorShare() {
      return {
        size: 'md',
        writing: { text: NOTE, start: 0, end: 0 },
        placedChoice: null,
      }
    },
  }
})

interface DrawnProps {
  children?: ReactNode
  style?: object
}

function listLineHeights(node: ReactNode): number[] {
  if (Array.isArray(node)) {
    return node.flatMap(listLineHeights)
  }

  if (isValidElement<DrawnProps>(node) == false) {
    return []
  }

  // The pieces are a component of their own, which is drawn here.
  if (typeof node.type == 'function' && node.type.name == 'StyledPieces') {
    const drawPieces = node.type as (props: DrawnProps) => ReactNode

    return listLineHeights(drawPieces(node.props))
  }

  const look = StyleSheet.flatten<{ lineHeight?: number }>(node.props.style)
  const lineHeight = look?.lineHeight
  const lineHeights = listLineHeights(node.props.children)

  if (lineHeight != null) {
    lineHeights.push(lineHeight)
  }

  return lineHeights
}

// The field reads the system as its file loads, so both load again.
async function readLineHeightsOn(system: 'android' | 'ios') {
  vi.resetModules()

  const { Platform } = await import('react-native')

  Platform.OS = system

  const { EditorField } = await import('./field')

  return listLineHeights(EditorField({ style: null }))
}

// With them, a heading was gone on Android once somebody typed on another line.
test('on Android no words in the field have a line height', async function staysReadable() {
  expect(await readLineHeightsOn('android')).toEqual([])
})

test('on an iPhone headings and words keep their line heights', async function keepsLines() {
  const lineHeights = await readLineHeightsOn('ios')

  expect(new Set(lineHeights)).toEqual(new Set([24, 27]))
})
