import type { ReactNode } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import { writeLabelId } from '../design/spoken-name'
import { useIsFinger } from '../hooks/use-is-finger'
import { CheckMark } from '../icons/check-mark'
import { Icon } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type CheckboxChecked = boolean | 'indeterminate'

type CheckboxMark = 'empty' | 'checked' | 'mixed'

interface CheckboxProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  // A Label with the same htmlFor names the checkbox. An iPhone needs label.
  id?: string
  checked?: CheckboxChecked
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  children?: ReactNode
  entrance?: EntrancePreset
}

export function Checkbox({
  label,
  id,
  checked = false,
  onCheckedChange,
  disabled = false,
  style,
  children,
  entrance,
}: CheckboxProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const design = useDesign()
  const mark = pickCheckboxMark(checked)
  const accessibilityChecked = pickAccessibilityChecked(mark)

  function handleCheckboxPress() {
    if (disabled) {
      return
    }

    if (onCheckedChange == null) {
      return
    }

    const nextChecked = pickNextChecked(checked)

    vibrate('tick')
    onCheckedChange(nextChecked)
  }

  function pickBoxLook() {
    const boxFill = pickBoxFill(mark, looks)

    if (disabled) {
      return [looks.box, boxFill, looks.disabled]
    }

    return [looks.box, boxFill]
  }

  function showCheckboxMark() {
    if (mark == 'empty') {
      return null
    }

    if (children == null) {
      if (mark == 'mixed') {
        return (
          <Icon
            color="primaryForeground"
            height={MIXED_MARK_SIDE}
            name="minus"
            strokeWidth={MIXED_MARK_STROKE_WIDTH}
            width={MIXED_MARK_SIDE}
          />
        )
      }

      return <CheckMark color={design.primaryForeground} />
    }

    if (typeof children == 'string') {
      return (
        <Text accessible={false} style={looks.mark}>
          {children}
        </Text>
      )
    }

    return children
  }

  const chosenBoxLook = pickBoxLook()

  return (
    <Entrance preset={entrance} style={[looks.root, style]}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="checkbox"
        aria-disabled={disabled}
        aria-checked={accessibilityChecked}
        aria-labelledby={writeLabelId(id)}
        disabled={disabled}
        hitSlop={readTouchMargin(design.switchThumb)}
        nativeID={id}
        style={chosenBoxLook}
        onPress={handleCheckboxPress}
      >
        {showCheckboxMark()}
        <FingerRoom />
      </Pressable>
    </Entrance>
  )
}

// A browser ignores hitSlop, so on its touch screens a larger unseen square in
// the checkbox takes the press. A mouse is exact, and keeps the box alone.
function FingerRoom() {
  const looks = useLooks(describeLooks)
  const isFinger = useIsFinger()

  if (Platform.OS != 'web' || isFinger == false) {
    return null
  }

  return <View style={looks.fingerRoom} />
}

const MIXED_MARK_SIDE = 14
const MIXED_MARK_STROKE_WIDTH = 2.5
const BOX_LINE_WIDTH = 1.5
const TOUCH_SIDE = 44

function readTouchMargin(boxSize: number): number {
  return Math.max((TOUCH_SIDE - boxSize) / 2, 0)
}

function describeLooks(design: Design) {
  // The shadcn box is 16px. This design keeps that length on the switch thumb.
  const boxSize = design.switchThumb

  // Never rounder than this, or a checkbox looks like a radio button.
  const roundestCorner = 5
  const boxCornerRadius = Math.min(design.radiusMedium / 2, roundestCorner)

  // Places inside the box are measured from the inner side of its line.
  const marginInsideLine = readTouchMargin(boxSize) + BOX_LINE_WIDTH

  const looks = StyleSheet.create({
    root: {
      width: boxSize,
      height: boxSize,
    },
    box: {
      width: boxSize,
      height: boxSize,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: BOX_LINE_WIDTH,
      borderRadius: boxCornerRadius,
    },
    fingerRoom: {
      position: 'absolute',
      top: -marginInsideLine,
      bottom: -marginInsideLine,
      left: -marginInsideLine,
      right: -marginInsideLine,
    },
    boxEmpty: {
      backgroundColor: design.background,
      borderColor: design.emptyControl,
    },
    boxFilled: {
      backgroundColor: design.primary,
      borderColor: design.chosenControl,
    },
    mark: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize,
      textAlign: 'center',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function pickCheckboxMark(checked: CheckboxChecked): CheckboxMark {
  switch (checked) {
    case 'indeterminate':
      return 'mixed'

    case true:
      return 'checked'

    case false:
      return 'empty'
  }
}

export function pickNextChecked(checked: CheckboxChecked): boolean {
  switch (checked) {
    case 'indeterminate':
      return true

    case true:
      return false

    case false:
      return true
  }
}

function pickBoxFill(mark: CheckboxMark, looks: Looks) {
  if (mark == 'empty') {
    return looks.boxEmpty
  }

  return looks.boxFilled
}

function pickAccessibilityChecked(mark: CheckboxMark): boolean | 'mixed' {
  switch (mark) {
    case 'checked':
      return true

    case 'mixed':
      return 'mixed'

    case 'empty':
      return false
  }
}

prepareLooks(describeLooks)
