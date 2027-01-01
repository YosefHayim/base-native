import type { ReactElement } from 'react'
import { Platform, type ScrollViewProps, StyleSheet, View } from 'react-native'
import { afterEach, describe, expect, test } from 'vitest'

import { Text } from '../text/text'
import { CodeBlockLine } from './code-block'
import { readCodeText } from './code-to-copy'
import { CodeScroller } from './parts'

function LineOfAnApp({ children }: { children: string }) {
  return <Text>$ {children}</Text>
}

const testPlatform = Platform.OS

afterEach(function restorePlatform() {
  Platform.OS = testPlatform
})

test('code is read from the left on a phone that reads from right to left', function readsFromTheLeft() {
  Platform.OS = 'ios'

  const scroller: ReactElement<ScrollViewProps> = CodeScroller({
    children: null,
    columnStyle: null,
    wrap: false,
  })
  const look = StyleSheet.flatten(scroller.props.style)

  expect(look).toMatchObject({ direction: 'ltr' })
})

describe('the text that a code block copies', function describeCopiedText() {
  test('is the code as it was written, with an empty last line', function keepText() {
    const code = 'pnpm install\n\npnpm dev\n'

    expect(readCodeText(code, CodeBlockLine)).toBe(code)
  })

  test('has each line of the block on a line of its own', function joinLines() {
    const lines = ['pnpm install', '', 'pnpm dev'].map(function showLine(code) {
      return <CodeBlockLine key={code}>{code}</CodeBlockLine>
    })

    expect(readCodeText(lines, CodeBlockLine)).toBe('pnpm install\n\npnpm dev')
    expect(readCodeText(<>{lines}</>, CodeBlockLine)).toBe(
      'pnpm install\n\npnpm dev',
    )
  })

  test('has each line on a line of its own when a part of the app holds them', function joinHeldLines() {
    const lines = ['pnpm dev', 'pnpm build'].map(function showLine(code) {
      return <CodeBlockLine key={code}>{code}</CodeBlockLine>
    })
    const code = (
      <View>
        <View>{lines}</View>
        {lines}
      </View>
    )

    expect(readCodeText(code, CodeBlockLine)).toBe(
      'pnpm dev\npnpm build\npnpm dev\npnpm build',
    )
  })

  test('is unknown when a part of the app shows more than lines', function refuseWordsBesideLine() {
    const code = 'pnpm install'
    const numberedLine = (
      <View>
        <Text>1</Text>
        <CodeBlockLine>{code}</CodeBlockLine>
      </View>
    )

    expect(readCodeText(numberedLine, CodeBlockLine)).toBeNull()
  })

  test('is unknown when a line is drawn by a component of the app', function refuseLine() {
    const lines = ['pnpm install', 'pnpm dev'].map(function showLine(code) {
      return <LineOfAnApp key={code}>{code}</LineOfAnApp>
    })

    expect(readCodeText(lines, CodeBlockLine)).toBeNull()
    expect(readCodeText(<View>{lines}</View>, CodeBlockLine)).toBeNull()
  })

  test('keeps a line whole when some of its words have a color', function joinWords() {
    const line = (
      <CodeBlockLine>
        <Text>pnpm</Text>
        <Text> dev --port {8090}</Text>
      </CodeBlockLine>
    )

    expect(readCodeText(line, CodeBlockLine)).toBe('pnpm dev --port 8090')
  })
})
