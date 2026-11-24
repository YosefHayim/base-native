import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from 'base-native/context-menu'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/context-menu.json'

const MENU_ACTIONS = [copy.firstAction, copy.secondAction] as const

const rowBorderWidth = 1

const looks = StyleSheet.create({
  row: {
    width: '100%',
    justifyContent: 'center',
    minHeight: theme.controlHeightLarge,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderWidth: rowBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  rowLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})

function showMenuAction(action: string) {
  return <ContextMenuItem key={action}>{action}</ContextMenuItem>
}

export function ContextMenuPreview() {
  const [isShown, setIsShown] = useState(false)

  function handleCheckedChange(nextChecked: boolean) {
    setIsShown(nextChecked)
  }

  return (
    <ContextMenu>
      <ContextMenuTrigger style={looks.row}>
        <Text style={looks.rowLabel}>{copy.rowLabel}</Text>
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
  )
}
