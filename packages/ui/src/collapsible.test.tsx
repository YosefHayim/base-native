import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from './collapsible'

async function opensTheContentOnPress() {
  const onOpenChange = vi.fn()
  const view = await render(
    <Collapsible onOpenChange={onOpenChange}>
      <CollapsibleTrigger>
        <Text>Details</Text>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Text>More details</Text>
      </CollapsibleContent>
    </Collapsible>,
  )

  expect(view.queryByText('More details')).toBeNull()

  await fireEvent.press(view.getByRole('button'))

  expect(onOpenChange).toHaveBeenCalledWith(true)
  expect(view.getByText('More details')).toBeTruthy()
}

async function blocksPressWhenDisabled() {
  const onOpenChange = vi.fn()
  const view = await render(
    <Collapsible disabled onOpenChange={onOpenChange}>
      <CollapsibleTrigger>
        <Text>Details</Text>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <Text>More details</Text>
      </CollapsibleContent>
    </Collapsible>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(onOpenChange).not.toHaveBeenCalled()
}

describe('Collapsible', function describeCollapsible() {
  test('opens the content on press', opensTheContentOnPress)
  test('blocks press when disabled', blocksPressWhenDisabled)
})
