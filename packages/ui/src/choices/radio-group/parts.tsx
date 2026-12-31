// How a radio group works. How it looks is in radio-group.tsx.
import { createContext, type ReactNode, useContext, useRef } from 'react'
import {
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useDesign, useVibration } from '../../design/design-provider'
import { useSpokenLabel } from '../../fields/field/words'
import { useArrowKeys } from '../../hooks/use-arrow-keys'
import { useOwnValue } from '../../hooks/use-own-value'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { splitPlace } from '../../motion/style-places'
import {
  TravellingMarkRoom,
  useMarkStop,
} from '../../motion/travelling-mark/travelling-mark'
import { Text } from '../../words-and-labels/text/text'
import { ONLY_SHOWN } from '../only-shown'

export type RadioGroupOrientation = 'vertical' | 'horizontal'

export interface RadioGroupProps {
  // What a screen reader says for the whole group. Nothing is shown.
  label?: string
  value?: string
  defaultValue?: string
  // With a value and without this the group only shows it, and a press goes to
  // the row around it.
  onValueChange?: (selected: string) => void
  disabled?: boolean
  orientation?: RadioGroupOrientation
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface RadioGroupItemProps {
  value: string
  disabled?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface RadioGroupBoxProps extends Omit<RadioGroupProps, 'orientation'> {
  travellingDotStyle: StyleProp<ViewStyle>
}

interface RadioChoiceProps extends RadioGroupItemProps {
  choiceStyle: StyleProp<ViewStyle>
  blockedStyle: StyleProp<ViewStyle>
}

interface RadioDotProps {
  style: StyleProp<ViewStyle>
  shownStyle: StyleProp<ViewStyle>
}

interface RadioWordsProps {
  style: StyleProp<TextStyle>
  children: ReactNode
}

interface RadioGroupSelection {
  isGroupDisabled: boolean
  isOnlyShown: boolean
  pickChoice: (choice: string) => void
  selectedChoice: string | null
}

const SharedSelection = createContext<RadioGroupSelection | null>(null)

const SharedIsSelected = createContext(false)

export function RadioGroupBox({
  label,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  children,
  style,
  entrance,
  travellingDotStyle,
}: RadioGroupBoxProps) {
  const design = useDesign()
  const vibrate = useVibration()
  const spokenLabel = useSpokenLabel(label)
  const [selectedChoice, changeChoice] = useOwnValue(
    value,
    defaultValue ?? null,
    onValueChange,
  )
  const isOnlyShown = value != null && onValueChange == null
  const groupRef = useRef<ViewInstance | null>(null)

  useArrowKeys({ groupRef, stopRole: 'radio', axis: 'both', isOnlyShown })

  function pickChoice(choice: string) {
    if (choice != selectedChoice) {
      vibrate('tick')
    }

    changeChoice(choice)
  }

  const selection: RadioGroupSelection = {
    isGroupDisabled: disabled,
    isOnlyShown,
    pickChoice,
    selectedChoice,
  }

  const { place, look } = splitPlace(style)

  return (
    <Entrance preset={entrance} style={place}>
      <SharedSelection value={selection}>
        <TravellingMarkRoom
          accessibilityLabel={spokenLabel}
          accessibilityRole="radiogroup"
          // Side by side the dot jumps over the words between two circles.
          hopHeight={design.switchThumb}
          inFront={true}
          markStyle={travellingDotStyle}
          radius={design.switchThumb / 4}
          ref={groupRef}
          style={look}
        >
          {children}
        </TravellingMarkRoom>
      </SharedSelection>
    </Entrance>
  )
}

export function RadioChoice({
  value: choice,
  disabled = false,
  children,
  style,
  choiceStyle,
  blockedStyle,
}: RadioChoiceProps) {
  const selection = useContext(SharedSelection)

  if (selection == null) {
    throw new Error('RadioGroupItem must sit inside RadioGroup')
  }

  const isSelected = isRadioSelected(selection.selectedChoice, choice)
  const isChoiceBlocked = selection.isGroupDisabled || disabled

  function handleChoicePress() {
    if (isChoiceBlocked || selection == null) {
      return
    }

    selection.pickChoice(choice)
  }

  return (
    <Pressable
      accessibilityRole="radio"
      aria-disabled={isChoiceBlocked}
      aria-checked={isSelected}
      disabled={isChoiceBlocked}
      style={[choiceStyle, isChoiceBlocked && blockedStyle, style]}
      onPress={handleChoicePress}
      {...(selection.isOnlyShown && ONLY_SHOWN)}
    >
      <SharedIsSelected value={isSelected}>{children}</SharedIsSelected>
    </Pressable>
  )
}

// The place of the dot is always there, so the dot of the group finds it.
export function RadioDot({ style, shownStyle }: RadioDotProps) {
  const isSelected = useContext(SharedIsSelected)
  const { stopRef, hasOwnMark } = useMarkStop(isSelected)

  return <View ref={stopRef} style={[style, hasOwnMark && shownStyle]} />
}

export function RadioWords({ style, children }: RadioWordsProps) {
  if (typeof children == 'string') {
    return <Text style={style}>{children}</Text>
  }

  return children
}

export function isRadioSelected(
  groupValue: string | null,
  itemValue: string,
): boolean {
  if (groupValue == null) {
    return false
  }

  return groupValue == itemValue
}
