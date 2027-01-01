import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { design } from 'touchmade/design'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'touchmade/dropdown-menu'
import copy from '@/copy/dropdown-menu.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

type MenuChoiceVariant = 'default' | 'destructive'

interface MenuChoice {
  key: string
  label: string
  variant: MenuChoiceVariant
}

const MENU_CHOICES: readonly MenuChoice[] = [
  { key: 'profile', label: copy.profile, variant: 'default' },
  { key: 'logOut', label: copy.logOut, variant: 'destructive' },
]

function showMenuChoice(choice: MenuChoice) {
  if (choice.variant == 'destructive') {
    return (
      <DropdownMenuItem key={choice.key} variant="destructive">
        {choice.label}
      </DropdownMenuItem>
    )
  }

  return <DropdownMenuItem key={choice.key}>{choice.label}</DropdownMenuItem>
}

export function DropdownMenuExamples() {
  const [isStatusShown, setIsStatusShown] = useState(false)

  function handleStatusChange(nextChecked: boolean) {
    setIsStatusShown(nextChecked)
  }

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.menuNote} title={copy.menuTitle}>
        <ExampleCase api={copy.accountApi} name={copy.accountName} span="half">
          <DropdownMenu entrance="none">
            <DropdownMenuTrigger style={styles.trigger}>
              <Text style={styles.triggerLabel}>{copy.trigger}</Text>
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuLabel>{copy.accountLabel}</DropdownMenuLabel>

              {MENU_CHOICES.map(showMenuChoice)}

              <DropdownMenuSeparator />

              <DropdownMenuCheckboxItem
                checked={isStatusShown}
                onCheckedChange={handleStatusChange}
              >
                {copy.showStatus}
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: design.controlHeight,
    paddingHorizontal: design.buttonPaddingSmall,
    backgroundColor: design.background,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
    borderWidth: 1,
  },
  triggerLabel: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
