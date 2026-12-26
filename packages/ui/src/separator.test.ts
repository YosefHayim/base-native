import { isValidElement, type ReactNode } from 'react'
import { describe, expect, test } from 'vitest'

import { Separator } from './separator'

const userStyle = { marginVertical: 12 }

function countUses(node: unknown): number {
  if (node == userStyle) {
    return 1
  }

  if (Array.isArray(node)) {
    let uses = 0

    for (const child of node) {
      uses += countUses(child)
    }

    return uses
  }

  if (isValidElement<{ style?: unknown; children?: ReactNode }>(node)) {
    return countUses(node.props.style) + countUses(node.props.children)
  }

  return 0
}

function appliesTheUserStyleOnce() {
  const quietLine = Separator({ style: userStyle })
  const announcedLine = Separator({ decorative: false, style: userStyle })

  expect(countUses(quietLine)).toBe(1)
  expect(countUses(announcedLine)).toBe(1)
}

describe('Separator', function describeSeparator() {
  test('a margin from the user is not doubled', appliesTheUserStyleOnce)
})
