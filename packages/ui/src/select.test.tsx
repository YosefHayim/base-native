import { fireEvent, render } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { describe, expect, test, vi } from 'vitest'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select'

interface SelectTestProps {
  defaultOpen?: boolean
  onValueChange?: (selected: string) => void
}

function renderSelect(children: ReactNode, selectProps: SelectTestProps = {}) {
  return render(
    <Select entrance="none" {...selectProps}>
      <SelectTrigger>
        <SelectValue placeholder="Choose a fruit" />
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </Select>,
  )
}

const FRUIT_ITEMS = (
  <>
    <SelectItem value="apple">Apple</SelectItem>
    <SelectItem value="pear">Pear</SelectItem>
  </>
)

async function showsThePlaceholder() {
  const view = await renderSelect(FRUIT_ITEMS)

  expect(view.getByText('Choose a fruit')).toBeTruthy()
  expect(view.getByRole('button')).toBeTruthy()
}

async function reportsTheChosenItem() {
  const onValueChange = vi.fn()
  const view = await renderSelect(FRUIT_ITEMS, {
    defaultOpen: true,
    onValueChange,
  })

  await fireEvent.press(view.getByText('Pear'))

  expect(onValueChange).toHaveBeenCalledWith('pear')
}

describe('Select', function describeSelect() {
  test('shows the placeholder while nothing is chosen', showsThePlaceholder)
  test('reports the chosen item', reportsTheChosenItem)
})
