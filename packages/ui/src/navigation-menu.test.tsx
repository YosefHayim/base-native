import { fireEvent, render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from './navigation-menu'

async function showsTheTrigger() {
  const view = await render(
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="docs">
          <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
          <NavigationMenuContent>
            <Text>Guides</Text>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>,
  )

  expect(view.getByText('Docs')).toBeTruthy()
  expect(view.getByRole('button')).toBeTruthy()
  expect(view.queryByText('Guides')).toBeNull()
}

async function opensThePanelOnPress() {
  const view = await render(
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem value="docs">
          <NavigationMenuTrigger>Docs</NavigationMenuTrigger>
          <NavigationMenuContent>
            <Text>Guides</Text>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>,
  )

  await fireEvent.press(view.getByRole('button'))

  expect(view.getByText('Guides')).toBeTruthy()
}

describe('NavigationMenu', function describeNavigationMenu() {
  test('shows the trigger', showsTheTrigger)
  test('opens the panel on press', opensThePanelOnPress)
})
