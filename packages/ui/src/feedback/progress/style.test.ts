import type { ReactNode } from 'react'
import { isValidElement } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { Progress } from './progress'
import { ProgressBar } from './progress-parts'

// Runs the component as a plain function, without a renderer.
vi.mock('react', async function replaceHooks(importOriginal) {
  const react = await importOriginal<typeof import('react')>()

  return {
    ...react,
    useState: function readStartingState(start: unknown) {
      return [start, vi.fn()]
    },
    useRef: function readStartingRef(start: unknown) {
      return { current: start }
    },
    useContext: function readDirection() {
      return 'ltr'
    },
    useLayoutEffect: vi.fn(),
    useSyncExternalStore: function readFullMotion() {
      return false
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

  const progress = Progress({ value: 40, style: userStyle })

  expect(countElementsStyledWith(progress, userStyle)).toBe(1)
}

function keepsTheStyleOnOneElement() {
  const userStyle = { marginTop: 12 }

  const bar = ProgressBar({
    value: 40,
    style: userStyle,
    measureStyle: {},
    fillStyle: {},
  })

  expect(countElementsStyledWith(bar, userStyle)).toBe(1)
}

describe('Progress style', function describeProgressStyle() {
  test('applies the caller style to one element only', appliesTheStyleOnce)
  test('draws that style on one element only', keepsTheStyleOnOneElement)
})
