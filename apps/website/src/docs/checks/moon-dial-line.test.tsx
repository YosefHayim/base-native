import { Children, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import type { TextProps } from 'react-native'
import { MoonDial } from 'touchmade/moon-dial'
import { expect, test, vi } from 'vitest'

const writtenTexts = vi.hoisted(function prepareList(): string[] {
  return []
})

vi.mock('react-native', async function noteEveryText(readReactNative) {
  const reactNative = await readReactNative<typeof import('react-native')>()

  function NotedText(props: TextProps) {
    writtenTexts.push(joinWords(props.children))

    return <reactNative.Text {...props} />
  }

  return { ...reactNative, Text: NotedText }
})

function joinWords(children: ReactNode) {
  return Children.toArray(children).join('')
}

// From right to left a phone moves a dot at the end of English words to their
// other side: "Next full moon August 28 56% lit ·" ran together.
test('the dot below the moon stands on its own, between how much is lit and the next full moon', function keepsDotBetween() {
  renderToStaticMarkup(<MoonDial />)

  const dotPlace = writtenTexts.indexOf('·')

  expect(writtenTexts[dotPlace - 1]).toContain('lit')
  expect(writtenTexts[dotPlace + 1]).toContain('full moon')
})
