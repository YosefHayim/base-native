import {
  createContext,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import { Text } from '../design/text'
import { useArrowKeys } from '../hooks/use-arrow-keys'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { TravellingMarkRoom, useMarkStop } from '../motion/travelling-mark'

export type RadioGroupOrientation = 'vertical' | 'horizontal'

interface RadioGroupSelection {
  isGroupDisabled: boolean
  pickChoice: (choice: string) => void
  selectedChoice: string | null
}

type RadioGroupDirection = Looks['column'] | Looks['row']

interface ChoiceDotProps {
  isSelected: boolean
}

interface ChoiceWordsProps {
  children: ReactNode
}

interface RadioGroupProps {
  // What a screen reader says for the whole group. Nothing is shown.
  label?: string
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  disabled?: boolean
  orientation?: RadioGroupOrientation
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface RadioGroupItemProps {
  value: string
  disabled?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function ChoiceDot({ isSelected }: ChoiceDotProps) {
  const looks = useLooks(describeLooks)
  const { stopRef, hasOwnMark } = useMarkStop(isSelected)

  // The place of the dot is always there, so the dot of the group finds it.
  return (
    <View ref={stopRef} style={[looks.dot, hasOwnMark && looks.shownDot]} />
  )
}

function ChoiceWords({ children }: ChoiceWordsProps) {
  const looks = useLooks(describeLooks)
  const isWords = typeof children == 'string'

  if (isWords) {
    return <Text style={looks.words}>{children}</Text>
  }

  return children
}

export function RadioGroup({
  label,
  value: controlledChoice,
  defaultValue,
  onValueChange,
  disabled = false,
  orientation = 'vertical',
  children,
  style,
  entrance,
}: RadioGroupProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const vibrate = useVibration()
  const [storedChoice, setStoredChoice] = useState(defaultValue ?? null)
  const selectedChoice = controlledChoice ?? storedChoice
  const groupRef = useRef<ViewInstance | null>(null)

  useArrowKeys({ groupRef, stopRole: 'radio', axis: 'both' })

  function pickChoice(choice: string) {
    if (choice != selectedChoice) {
      vibrate('tick')
    }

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

  const chosenGroupLook = pickGroupDirection(orientation, looks)

  return (
    <Entrance preset={entrance}>
      <RadioGroupSelectionSlot.Provider value={selection}>
        <TravellingMarkRoom
          accessibilityLabel={label}
          accessibilityRole="radiogroup"
          // Side by side the dot jumps over the words between two circles.
          hopHeight={design.switchThumb}
          inFront={true}
          markStyle={looks.travellingDot}
          radius={design.switchThumb / 4}
          ref={groupRef}
          style={[looks.group, chosenGroupLook, style]}
        >
          {children}
        </TravellingMarkRoom>
      </RadioGroupSelectionSlot.Provider>
    </Entrance>
  )
}

export function RadioGroupItem({
  value: choice,
  disabled = false,
  children,
  style,
}: RadioGroupItemProps) {
  const looks = useLooks(describeLooks)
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

  const chosenChoiceLook = pickChoiceLook(isChoiceBlocked, looks)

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

const circleBorderWidth = 1.5

function describeLooks(design: Design) {
  // The selected mark is half the ring, matching the shadcn size-2 dot.
  const circleRadius = design.switchThumb / 2
  const selectedDotRadius = circleRadius / 2

  const looks = StyleSheet.create({
    group: {
      gap: design.dialogGap,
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
      gap: design.actionGap,
    },
    circle: {
      width: design.switchThumb,
      height: design.switchThumb,
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: circleBorderWidth,
      borderColor: design.emptyControl,
      borderRadius: circleRadius,
      backgroundColor: design.transparent,
    },
    dot: {
      width: circleRadius,
      height: circleRadius,
    },
    // Android draws a square when the color comes later than the round corners.
    shownDot: {
      borderRadius: selectedDotRadius,
      backgroundColor: design.chosenControl,
    },
    travellingDot: {
      backgroundColor: design.chosenControl,
    },
    blocked: {
      opacity: design.disabledOpacity,
    },
    words: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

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

function pickGroupDirection(
  orientation: RadioGroupOrientation,
  looks: Looks,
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

function pickChoiceLook(isChoiceBlocked: boolean, looks: Looks) {
  const isLookBlocked = isChoiceBlocked

  if (isLookBlocked) {
    return looks.blocked
  }

  return null
}

const RadioGroupSelectionSlot = createContext<RadioGroupSelection | null>(null)

prepareLooks(describeLooks)
