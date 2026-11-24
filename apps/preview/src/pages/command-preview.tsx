import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from 'base-native/command'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/command.json'

const triggerBorderWidth = 1

interface CommandPart {
  commandKey: string
  commandName: string
  onPick: () => void
  shortcut: string
}

interface PickedCommandProps {
  pickedName: string | null
}

function showCommandPart(part: CommandPart) {
  return (
    <CommandItem
      key={part.commandKey}
      value={part.commandName}
      onSelect={part.onPick}
    >
      <Text style={looks.commandName}>{part.commandName}</Text>
      <CommandShortcut>{part.shortcut}</CommandShortcut>
    </CommandItem>
  )
}

function PickedCommand({ pickedName }: PickedCommandProps) {
  const isNothingPicked = pickedName == null

  if (isNothingPicked) {
    return null
  }

  return <Text style={looks.picked}>{pickedName}</Text>
}

export function CommandPreview() {
  const [isOpen, setIsOpen] = useState(false)
  const [pickedName, setPickedName] = useState<string | null>(null)

  function handleOpenPress() {
    setIsOpen(true)
  }

  function handleOpenChange(nextOpen: boolean) {
    setIsOpen(nextOpen)
  }

  function pickCalendar() {
    setPickedName(copy.calendar)
    setIsOpen(false)
  }

  function pickSearch() {
    setPickedName(copy.search)
    setIsOpen(false)
  }

  function pickCalculator() {
    setPickedName(copy.calculator)
    setIsOpen(false)
  }

  const suggestionParts: readonly CommandPart[] = [
    {
      commandKey: 'calendar',
      commandName: copy.calendar,
      onPick: pickCalendar,
      shortcut: copy.calendarShortcut,
    },
    {
      commandKey: 'search',
      commandName: copy.search,
      onPick: pickSearch,
      shortcut: copy.searchShortcut,
    },
  ]

  const toolParts: readonly CommandPart[] = [
    {
      commandKey: 'calculator',
      commandName: copy.calculator,
      onPick: pickCalculator,
      shortcut: copy.calculatorShortcut,
    },
  ]

  return (
    <View style={looks.page}>
      <Pressable
        accessibilityRole="button"
        style={looks.openButton}
        onPress={handleOpenPress}
      >
        <Text style={looks.openLabel}>{copy.openLabel}</Text>
      </Pressable>

      <CommandDialog
        description={copy.dialogDescription}
        open={isOpen}
        title={copy.dialogTitle}
        onOpenChange={handleOpenChange}
      >
        <CommandInput />

        <CommandList>
          <CommandEmpty>{copy.emptyLabel}</CommandEmpty>

          <CommandGroup>
            <Text style={looks.groupLabel}>{copy.suggestionsLabel}</Text>
            {suggestionParts.map(showCommandPart)}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup>
            <Text style={looks.groupLabel}>{copy.toolsLabel}</Text>
            {toolParts.map(showCommandPart)}
          </CommandGroup>
        </CommandList>
      </CommandDialog>

      <PickedCommand pickedName={pickedName} />
    </View>
  )
}

const looks = StyleSheet.create({
  page: {
    alignItems: 'flex-start',
    gap: theme.dialogGap,
  },
  openButton: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingSmall,
    borderWidth: triggerBorderWidth,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.background,
  },
  openLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  picked: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
  groupLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  commandName: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
})
