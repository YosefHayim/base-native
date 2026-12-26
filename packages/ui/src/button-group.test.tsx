import type { ReactElement, ReactNode } from 'react'
import { describe, expect, test } from 'vitest'

import { Button, type ButtonSize } from './button'
import { ButtonGroup, ButtonGroupText } from './button-group'

interface Branch {
  children?: ReactNode
  value?: { partHeight: number }
}

function readDrawnParts(children: ReactNode) {
  const entrance = ButtonGroup({ children }) as ReactElement<Branch>
  const frame = entrance.props.children as ReactElement<Branch>

  return frame.props.children
}

function readTextHeight(size: ButtonSize) {
  const button = <Button key="button" label="Undo" size={size} />
  const count = '3'
  const text = <ButtonGroupText key="text">{count}</ButtonGroupText>
  const parts = readDrawnParts([button, text]) as ReactElement<Branch>[]
  const textCell = parts[1] as ReactElement<Branch>
  const provider = textCell.props.children as ReactElement<Branch>

  return provider.props.value?.partHeight
}

function leavesAGroupWithAnotherControlAlone() {
  const button = <Button key="button" label="Search" />
  const field = <input key="field" />
  const children = [button, field]

  expect(readDrawnParts(children)).toBe(children)
}

function givesTextTheHeightOfItsButtons() {
  expect(readTextHeight('extraSmall')).toBe(22)
  expect(readTextHeight('small')).toBe(30)
  expect(readTextHeight('medium')).toBe(34)
  expect(readTextHeight('large')).toBe(38)
  expect(readTextHeight('iconSmall')).toBe(30)
}

function describeButtonGroup() {
  test(
    'draws no shared outline when a child is not a group part',
    leavesAGroupWithAnotherControlAlone,
  )
  test('makes text as tall as its buttons', givesTextTheHeightOfItsButtons)
}

describe('ButtonGroup', describeButtonGroup)
