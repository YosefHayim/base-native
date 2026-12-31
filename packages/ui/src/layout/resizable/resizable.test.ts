import { isValidElement, type ReactNode } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { ResizableHandle, ResizablePanel } from './resizable'
import { ResizableGroupBox } from './resizable-parts'

// The group is called as a plain function here, so state needs no renderer.
vi.mock('react', async function keepReactWithPlainState(importOriginal) {
  const react = await importOriginal<typeof import('react')>()

  function useState(initial: unknown) {
    if (typeof initial == 'function') {
      return [initial(), vi.fn()]
    }

    return [initial, vi.fn()]
  }

  return { ...react, useState }
})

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
  const drawnGroup = ResizableGroupBox({
    children: null,
    style: userStyle,
    panelType: ResizablePanel,
    handleType: ResizableHandle,
    handleThickness: 1,
    rootStyle: {},
    fillStyle: {},
    acrossStyle: {},
    downStyle: {},
  })

  expect(countUses(drawnGroup)).toBe(1)
}

describe('ResizablePanelGroup', function describePanelGroup() {
  test('a margin from the user is not doubled', appliesTheUserStyleOnce)
})
