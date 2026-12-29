import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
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
import { Text } from '../design/text'
import { CheckMark } from '../icons/check-mark'
import { Icon } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'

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
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return
    }

    const isMissingChange = onCheckedChange == null

    if (isMissingChange) {
      return
    }

    const nextChecked = pickNextChecked(checked)

    vibrate('tick')
    onCheckedChange(nextChecked)
  }

  function pickBoxLook() {
    const boxFill = pickBoxFill(mark, looks)
    const isPressBlocked = disabled

    if (isPressBlocked) {
      return [looks.box, boxFill, looks.disabled]
    }

    return [looks.box, boxFill]
  }

  function showCheckboxMark() {
    const isEmpty = mark == 'empty'

    if (isEmpty) {
      return null
    }

    const isThereNoMark = children == null

    if (isThereNoMark) {
      const isMixed = mark == 'mixed'

      if (isMixed) {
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

    const isGlyphWords = typeof children == 'string'

    if (isGlyphWords) {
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
        accessibilityState={{ checked: accessibilityChecked, disabled }}
        aria-checked={accessibilityChecked}
        aria-labelledby={writeLabelId(id)}
        disabled={disabled}
        nativeID={id}
        style={chosenBoxLook}
        onPress={handleCheckboxPress}
      >
        {showCheckboxMark()}
      </Pressable>
    </Entrance>
  )
}

const MIXED_MARK_SIDE = 14
const MIXED_MARK_STROKE_WIDTH = 2.5

function describeLooks(design: Design) {
  // The shadcn box is 16px. This design keeps that length on the switch thumb.
  const boxSize = design.switchThumb

  // Never rounder than this, or a checkbox looks like a radio button.
  const roundestCorner = 5
  const boxCornerRadius = Math.min(design.radiusMedium / 2, roundestCorner)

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
      borderWidth: 1.5,
      borderRadius: boxCornerRadius,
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
  const isEmpty = mark == 'empty'

  if (isEmpty) {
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
