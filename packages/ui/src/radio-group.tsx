import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export function isRadioSelected(
  groupValue: string | null,
  itemValue: string,
): boolean {
  const isNothingSelected = groupValue == null

  if (isNothingSelected) {
    return false
  }

  return groupValue == itemValue
}

// The selected mark is half the ring, matching the shadcn size-2 dot.
const circleBorderWidth = 1
const circleRadius = theme.switchThumb / 2
const selectedDotRadius = circleRadius / 2

export type RadioGroupOrientation = 'vertical' | 'horizontal'

interface RadioGroupSelection {
  isGroupDisabled: boolean
  pickChoice: (choice: string) => void
  selectedChoice: string | null
}

const RadioGroupSelectionSlot = createContext<RadioGroupSelection | null>(null)

const looks = StyleSheet.create({
  group: {
    gap: theme.dialogGap,
  },
  column: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  circle: {
    width: theme.switchThumb,
    height: theme.switchThumb,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: circleBorderWidth,
    borderColor: theme.border,
    borderRadius: circleRadius,
    backgroundColor: theme.transparent,
  },
  dot: {
    width: circleRadius,
    height: circleRadius,
    borderRadius: selectedDotRadius,
    backgroundColor: theme.primary,
  },
  blocked: {
    opacity: theme.disabledOpacity,
  },
  words: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})

type RadioGroupDirection = (typeof looks)['column'] | (typeof looks)['row']

function pickGroupDirection(
  orientation: RadioGroupOrientation,
): RadioGroupDirection {
  switch (orientation) {
    case 'vertical':
      return looks.column

    case 'horizontal':
      return looks.row
  }
}

function missingRadioGroup(): never {
  throw new Error('RadioGroupItem must sit inside RadioGroup')
}

function readIsChoiceBlocked(
  isGroupDisabled: boolean,
  isChoiceDisabled: boolean,
) {
  const isBlockedByGroup = isGroupDisabled

  if (isBlockedByGroup) {
    return true
  }

  return isChoiceDisabled
}

function pickChoiceLook(isChoiceBlocked: boolean) {
  const isLookBlocked = isChoiceBlocked

  if (isLookBlocked) {
    return looks.blocked
  }

  return null
}

interface ChoiceDotProps {
  isSelected: boolean
}

function ChoiceDot({ isSelected }: ChoiceDotProps) {
  const isDotHidden = isSelected == false

  if (isDotHidden) {
    return null
  }

  return <View style={looks.dot} />
}

interface ChoiceWordsProps {
  children: ReactNode
}

function ChoiceWords({ children }: ChoiceWordsProps) {
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={looks.words}>{children}</Text>
  }

  return children
}

interface RadioGroupProps {
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  disabled?: boolean
  orientation?: RadioGroupOrientation
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function RadioGroup({
  value: controlledChoice,
  defaultValue,
  onValueChange,
  disabled = false,
  orientation = 'vertical',
  children,
  style,
  entrance = 'rise',
}: RadioGroupProps) {
  const [storedChoice, setStoredChoice] = useState(defaultValue ?? null)
  const selectedChoice = controlledChoice ?? storedChoice

  function pickChoice(choice: string) {
    const isUncontrolled = controlledChoice == null

    if (isUncontrolled) {
      setStoredChoice(choice)
    }

    const isThereNoListener = onValueChange == null

    if (isThereNoListener) {
      return
    }

    onValueChange(choice)
  }

  const selection: RadioGroupSelection = {
    isGroupDisabled: disabled,
    pickChoice,
    selectedChoice,
  }

  const chosenGroupLook = pickGroupDirection(orientation)

  return (
    <Entrance preset={entrance}>
      <RadioGroupSelectionSlot.Provider value={selection}>
        <View
          accessibilityRole="radiogroup"
          style={[looks.group, chosenGroupLook, style]}
        >
          {children}
        </View>
      </RadioGroupSelectionSlot.Provider>
    </Entrance>
  )
}

interface RadioGroupItemProps {
  value: string
  disabled?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function RadioGroupItem({
  value: choice,
  disabled = false,
  children,
  style,
}: RadioGroupItemProps) {
  const sharedSelection = useContext(RadioGroupSelectionSlot)
  const selection = sharedSelection ?? missingRadioGroup()

  const isSelected = isRadioSelected(selection.selectedChoice, choice)
  const isChoiceBlocked = readIsChoiceBlocked(
    selection.isGroupDisabled,
    disabled,
  )

  function handleChoicePress() {
    const isPressBlocked = isChoiceBlocked

    if (isPressBlocked) {
      return
    }

    selection.pickChoice(choice)
  }

  const chosenChoiceLook = pickChoiceLook(isChoiceBlocked)

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isSelected, disabled: isChoiceBlocked }}
      aria-checked={isSelected}
      disabled={isChoiceBlocked}
      style={[looks.choice, chosenChoiceLook, style]}
      onPress={handleChoicePress}
    >
      <View style={looks.circle}>
        <ChoiceDot isSelected={isSelected} />
      </View>
      <ChoiceWords>{children}</ChoiceWords>
    </Pressable>
  )
}
