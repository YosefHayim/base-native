import { describe, expect, test } from 'vitest'

import { Text } from '../text/text'
import { CodeBlockLine } from './code-block'
import { readCodeText } from './code-to-copy'

function LineOfAnApp() {
  return null
}

describe('the text that a code block copies', function describeCopiedText() {
  test('is the code as it was written, with an empty last line', function keepText() {
    expect(readCodeText('pnpm install\n\npnpm dev\n')).toBe(
      'pnpm install\n\npnpm dev\n',
    )
  })

  test('has each line of the block on a line of its own', function joinLines() {
    const lines = ['pnpm install', '', 'pnpm dev'].map(function showLine(code) {
      return <CodeBlockLine key={code}>{code}</CodeBlockLine>
    })

    expect(readCodeText(lines)).toBe('pnpm install\n\npnpm dev')
    expect(readCodeText(<>{lines}</>)).toBe('pnpm install\n\npnpm dev')
  })

  test('is unknown when a line is drawn by a component of the app', function refuseLine() {
    expect(readCodeText(['pnpm install', <LineOfAnApp key="own" />])).toBeNull()
  })

  test('keeps a line whole when some of its words have a color', function joinWords() {
    const line = (
      <CodeBlockLine>
        <Text>pnpm</Text>
        <Text> dev --port {8090}</Text>
      </CodeBlockLine>
    )

    expect(readCodeText(line)).toBe('pnpm dev --port 8090')
  })
})
