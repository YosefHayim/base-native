import type { ReactNode } from 'react'
import { isValidElement } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Spinner } from './spinner'

// Runs the component as a plain function, without a renderer.
vi.mock('react', async function replaceHooks(importOriginal) {
  const react = await importOriginal<typeof import('react')>()

  return {
    ...react,
    useState: function readStartingState(start: unknown) {
      if (typeof start == 'function') {
        return [start(), vi.fn()]
      }

      return [start, vi.fn()]
    },
    useEffect: vi.fn(),
    useSyncExternalStore: function readFullMotion() {
      return false
    },
  }
})

// The spinner is called here as a plain function, so nothing can hand it the
// app's words. It gets the English ones.
vi.mock('../../hooks/use-words', async function readEnglishWords() {
  const { englishSharedWords } = await import('../../design/language')

  return {
    useSharedWords: function readSharedWords() {
      return englishSharedWords
    },
  }
})

interface StyledProps {
  children?: ReactNode
  style?: unknown
}

function countElementsStyledWith(node: ReactNode, userStyle: object): number {
  if (isValidElement<StyledProps>(node) == false) {
    return 0
  }

  const styles = [node.props.style].flat()
  const childCount = countElementsStyledWith(node.props.children, userStyle)

  if (styles.includes(userStyle)) {
    return childCount + 1
  }

  return childCount
}

function appliesTheStyleOnce() {
  const userStyle = { marginTop: 12 }

  const spinner = Spinner({ style: userStyle })

  expect(countElementsStyledWith(spinner, userStyle)).toBe(1)
}

describe('Spinner style', function describeSpinnerStyle() {
  test('applies the caller style to one element only', appliesTheStyleOnce)
})
