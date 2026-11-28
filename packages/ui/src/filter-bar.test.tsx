import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import { FilterBar } from './filter-bar'

async function reportsClauseAndPeriodPresses() {
  const onRemove = vi.fn()
  const onPress = vi.fn()
  const view = await render(
    <FilterBar.Root entrance="none">
      <FilterBar.Content>
        <FilterBar.Clause
          fieldLabel="Status"
          operatorLabel="is"
          pickedLabel="Open"
          removeLabel="Remove status"
          onRemove={onRemove}
        />
      </FilterBar.Content>
      <FilterBar.Actions>
        <FilterBar.Period isChosen={false} label="Today" onPress={onPress} />
      </FilterBar.Actions>
    </FilterBar.Root>,
  )

  expect(view.getByText('Status')).toBeTruthy()
  expect(view.getByText('Open')).toBeTruthy()

  await fireEvent.press(view.getByLabelText('Remove status'))
  await fireEvent.press(view.getByRole('button', { name: 'Today' }))

  expect(onRemove).toHaveBeenCalledTimes(1)
  expect(onPress).toHaveBeenCalledTimes(1)
}

describe('FilterBar', function describeFilterBar() {
  test('reports clause and period presses', reportsClauseAndPeriodPresses)
})
