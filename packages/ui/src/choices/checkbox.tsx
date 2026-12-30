import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import type { Design } from '../design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { writeLabelId } from '../design/spoken-name'
import { FingerRoom, readFingerMargin } from '../device/finger-room'
import { CheckSign, MinusSign } from '../icons/signs'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { CheckboxFill } from './checkbox-fill'

type CheckboxChecked = boolean | 'indeterminate'

interface CheckboxProps {
  // What a screen reader says. Nothing is shown.
  label?: string
  // A Label with the same htmlFor names the checkbox. An iPhone needs label.
  id?: string
  checked?: CheckboxChecked
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  // Your own sign in place of the check.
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
  const design = useDesign()
  const styles = useStyles(createStyles)
  const vibrate = useVibration()

  const fingerMargin = readFingerMargin(design.switchThumb)

  function handlePress() {
    if (onCheckedChange == null) {
      return
    }

    const nextChecked = pickNextChecked(checked)

    vibrate('tick')
    onCheckedChange(nextChecked)
  }

  return (
    <Entrance preset={entrance} style={[styles.root, style]}>
      <Pressable
        accessibilityLabel={label}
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
        style={[styles.box, disabled && styles.disabled]}
        onPress={handlePress}
      >
        <CheckboxSign checked={checked}>{children}</CheckboxSign>
        <FingerRoom margin={fingerMargin + BOX_LINE_WIDTH} />
      </Pressable>
    </Entrance>
  )
}

interface CheckboxSignProps {
  checked: CheckboxChecked
  children: ReactNode
}

function CheckboxSign({ checked, children }: CheckboxSignProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [firstChecked] = useState(checked)
  const [hasChanged, setHasChanged] = useState(false)
  // The sign stays while the box empties.
  const [shownChecked, setShownChecked] = useState(checked)

  if (checked != firstChecked && hasChanged == false) {
    setHasChanged(true)
  }

  if (checked != false && checked != shownChecked) {
    setShownChecked(checked)
  }

  // It stays on the screen while the box is empty, so it knows what changed.
  return (
    <CheckboxFill isShown={checked != false} style={styles.filling}>
      {drawSign()}
    </CheckboxFill>
  )

  function drawSign() {
    if (typeof children == 'string') {
      return (
        <Text accessible={false} style={styles.writtenSign}>
          {children}
        </Text>
      )
    }

    if (children != null) {
      return children
    }

    if (shownChecked == 'indeterminate') {
      return <MinusSign color={design.primaryForeground} />
    }

    // A box that opens ticked doesn't move.
    return <CheckSign color={design.primaryForeground} isDrawnIn={hasChanged} />
  }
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

const BOX_LINE_WIDTH = 1.5

// Any rounder, and it looks like a radio button.
const ROUNDEST_CORNER = 5

function createStyles(design: Design) {
  const boxSize = design.switchThumb

  const styles = StyleSheet.create({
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
      borderRadius: Math.min(design.radiusMedium / 2, ROUNDEST_CORNER),
      borderColor: design.emptyControl,
      backgroundColor: design.background,
    },
    // Lies on top of the empty box, its line included.
    filling: {
      position: 'absolute',
      top: -BOX_LINE_WIDTH,
      left: -BOX_LINE_WIDTH,
      width: boxSize,
      height: boxSize,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: BOX_LINE_WIDTH,
      borderRadius: Math.min(design.radiusMedium / 2, ROUNDEST_CORNER),
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    writtenSign: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
