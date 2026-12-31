// How a checkbox works. How it looks is in checkbox.tsx.
import { createContext, type ReactNode, useContext } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import { useDesign, useVibration } from '../../design/design-provider'
import { writeLabelId } from '../../design/spoken-name'
import { FingerRoom, readFingerMargin } from '../../device/finger-room'
import { useSpokenLabel } from '../../fields/field/words'
import { CheckSign, MinusSign } from '../../icons/signs'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { ONLY_SHOWN } from '../only-shown'
import { type CheckboxChecked, useCheckboxSign } from '../use-checkbox-sign'
import { CheckboxFill } from './fill'

export interface CheckboxProps {
  // What a screen reader says. In a Field, its label is said by itself.
  label?: string
  // Only for a Label outside a Field, which has the same htmlFor.
  id?: string
  checked?: CheckboxChecked
  // Without it the box only shows its state, and a press goes to the row around it.
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  // Your own sign in place of the check.
  children?: ReactNode
  entrance?: EntrancePreset
}

interface CheckboxBoxProps extends CheckboxProps {
  boxStyle: StyleProp<ViewStyle>
}

interface CheckboxFillingProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface CheckboxSignProps {
  style: StyleProp<TextStyle>
  children: ReactNode
}

interface CheckboxState {
  isFilled: boolean
  sign: CheckboxChecked
  isDrawnIn: boolean
}

const SharedCheckbox = createContext<CheckboxState>({
  isFilled: false,
  sign: false,
  isDrawnIn: false,
})

export function CheckboxBox({
  label,
  id,
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
  boxStyle,
  children,
  entrance,
}: CheckboxBoxProps) {
  const design = useDesign()
  const vibrate = useVibration()
  const spokenLabel = useSpokenLabel(label)
  const { sign, isDrawnIn } = useCheckboxSign(checked)

  const fingerMargin = readFingerMargin(design.switchThumb)
  const { width, height, borderWidth } = StyleSheet.flatten(boxStyle) ?? {}
  let lineWidth = 0

  if (typeof borderWidth == 'number') {
    lineWidth = borderWidth
  }

  function handlePress() {
    if (onCheckedChange == null) {
      return
    }

    const nextChecked = pickNextChecked(checked)

    vibrate('tick')
    onCheckedChange(nextChecked)
  }

  return (
    <Entrance preset={entrance} style={[{ width, height }, style]}>
      <Pressable
        accessibilityLabel={spokenLabel}
        accessibilityRole="checkbox"
        aria-checked={readSpokenState(checked)}
        aria-disabled={disabled}
        aria-labelledby={writeLabelId(id)}
        disabled={disabled}
        hitSlop={fingerMargin}
        nativeID={id}
        // Android would fade the two lines of the check one by one, and show
        // where they meet.
        needsOffscreenAlphaCompositing={disabled}
        style={boxStyle}
        onPress={handlePress}
        {...(onCheckedChange == null && ONLY_SHOWN)}
      >
        <SharedCheckbox value={{ isFilled: checked != false, sign, isDrawnIn }}>
          {children}
        </SharedCheckbox>
        <FingerRoom margin={fingerMargin + lineWidth} />
      </Pressable>
    </Entrance>
  )
}

// Fades in over the empty box.
export function CheckboxFilling({ style, children }: CheckboxFillingProps) {
  const { isFilled } = useContext(SharedCheckbox)

  return (
    <CheckboxFill isShown={isFilled} style={style}>
      {children}
    </CheckboxFill>
  )
}

// A check, a dash, or your own sign.
export function CheckboxSign({ style, children }: CheckboxSignProps) {
  const design = useDesign()
  const { sign, isDrawnIn } = useContext(SharedCheckbox)
  const { color } = StyleSheet.flatten(style) ?? {}
  let signColor = design.primaryForeground

  if (typeof color == 'string') {
    signColor = color
  }

  if (typeof children == 'string') {
    return (
      <Text accessible={false} style={style}>
        {children}
      </Text>
    )
  }

  if (children != null) {
    return children
  }

  if (sign == 'indeterminate') {
    return <MinusSign color={signColor} />
  }

  return <CheckSign color={signColor} isDrawnIn={isDrawnIn} />
}

// A press checks everything that is not fully checked yet.
export function pickNextChecked(checked: CheckboxChecked): boolean {
  return checked != true
}

function readSpokenState(checked: CheckboxChecked): boolean | 'mixed' {
  if (checked == 'indeterminate') {
    return 'mixed'
  }

  return checked
}
