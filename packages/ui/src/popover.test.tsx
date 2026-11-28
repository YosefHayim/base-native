import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from './popover'

async function showsTheContentWhenOpenByDefault() {
  const view = await render(
    <Popover defaultOpen>
      <PopoverTrigger>
        <Text>Open</Text>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>More details</PopoverTitle>
      </PopoverContent>
    </Popover>,
  )

  expect(view.getByText('Open')).toBeTruthy()
  expect(view.getByText('More details')).toBeTruthy()
}

async function reportsOpeningFromTheTrigger() {
  const onOpenChange = vi.fn()
  const view = await render(
    <Popover onOpenChange={onOpenChange}>
      <PopoverTrigger>
        <Text>Open</Text>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>More details</PopoverTitle>
      </PopoverContent>
    </Popover>,
  )

  expect(view.queryByText('More details')).toBeNull()

  await fireEvent.press(view.getByRole('button'))

  expect(onOpenChange).toHaveBeenCalledWith(true)
  expect(view.getByText('More details')).toBeTruthy()
}

describe('Popover', function describePopover() {
  test(
    'shows the content when open by default',
    showsTheContentWhenOpenByDefault,
  )
  test('reports opening from the trigger', reportsOpeningFromTheTrigger)
})
