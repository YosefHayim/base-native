import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test, vi } from 'vitest'

import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

function renderTabs(onValueChange = vi.fn()) {
  return render(
    <Tabs defaultValue="one" entrance="none" onValueChange={onValueChange}>
      <TabsList>
        <TabsTrigger value="one">
          <Text>One</Text>
        </TabsTrigger>
        <TabsTrigger value="two">
          <Text>Two</Text>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="one">
        <Text>First panel</Text>
      </TabsContent>
      <TabsContent value="two">
        <Text>Second panel</Text>
      </TabsContent>
    </Tabs>,
  )
}

async function showsTheInitialPanel() {
  const view = await renderTabs()

  const tabs = view.getAllByRole('tab')
  expect(tabs).toHaveLength(2)
  expect(tabs[0]).toHaveProp('accessibilityState', {
    disabled: false,
    selected: true,
  })
  expect(view.getByText('First panel')).toBeTruthy()
  expect(view.queryByText('Second panel')).toBeNull()
}

async function switchesToThePressedTab() {
  const onValueChange = vi.fn()
  const view = await renderTabs(onValueChange)

  await fireEvent.press(view.getByRole('tab', { name: 'Two' }))

  expect(onValueChange).toHaveBeenCalledWith('two')
  expect(view.getByText('Second panel')).toBeTruthy()
  expect(view.queryByText('First panel')).toBeNull()
}

describe('Tabs', function describeTabs() {
  test('shows the initial panel', showsTheInitialPanel)
  test('switches to the pressed tab', switchesToThePressedTab)
})
