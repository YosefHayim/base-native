import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useStyles } from '../design/design-provider'

interface PickerButtonProps {
  // Said by a screen reader. Only the icon shows.
  label: string
  // Only for a button that stays on.
  on?: boolean
  disabled: boolean
  onPress: () => void
  children: ReactNode
}

// The quiet icon buttons under the image picker and the gradient picker.
export function PickerButton({
  label,
  on,
  disabled,
  onPress,
  children,
}: PickerButtonProps) {
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.button, (pressed || disabled) && styles.quietButton]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      aria-selected={on == true}
      aria-pressed={on}
      disabled={disabled}
      onPress={onPress}
      style={pickLook}
    >
      <View style={[styles.plate, on == true && styles.filledPlate]}>
        {children}
      </View>
    </Pressable>
  )
}

const BUTTON_SIDE = 44
const PLATE_SIDE = 36

// The plate is smaller than the place a finger can press. A row that ends with
// such a button is this much wider, so the plate ends where the row's content does.
export const ROOM_AROUND_PLATE = (BUTTON_SIDE - PLATE_SIDE) / 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    button: {
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    quietButton: {
      opacity: design.disabledOpacity,
    },
    plate: {
      width: PLATE_SIDE,
      height: PLATE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
    filledPlate: {
      backgroundColor: design.secondary,
    },
  })

  return styles
}

prepareStyles(createStyles)
