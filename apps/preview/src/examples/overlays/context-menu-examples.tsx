import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from 'touchmade/context-menu'
import { design } from 'touchmade/design'
import copy from '@/copy/context-menu.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const MENU_ACTIONS = [copy.firstAction, copy.secondAction] as const

const triggerBorderWidth = 1

function showMenuAction(action: string) {
  return <ContextMenuItem key={action}>{action}</ContextMenuItem>
}

export function ContextMenuExamples() {
  const [isShown, setIsShown] = useState(false)

  function handleCheckedChange(nextChecked: boolean) {
    setIsShown(nextChecked)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.menuNote} title={copy.menuTitle}>
        <ExampleCase
          api={copy.longPressApi}
          name={copy.longPressName}
          span="half"
        >
          <ContextMenu entrance="none">
            <ContextMenuTrigger style={looks.trigger}>
              <Text style={looks.triggerLabel}>{copy.rowLabel}</Text>
            </ContextMenuTrigger>

            <ContextMenuContent>
              <ContextMenuLabel>{copy.menuLabel}</ContextMenuLabel>

              {MENU_ACTIONS.map(showMenuAction)}

              <ContextMenuSeparator />

              <ContextMenuCheckboxItem
                checked={isShown}
                onCheckedChange={handleCheckedChange}
              >
                {copy.checkboxLabel}
              </ContextMenuCheckboxItem>
            </ContextMenuContent>
          </ContextMenu>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  trigger: {
    width: '100%',
    justifyContent: 'center',
    minHeight: design.controlHeightLarge,
    paddingHorizontal: design.buttonPaddingSmall,
    borderWidth: triggerBorderWidth,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    backgroundColor: design.background,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
