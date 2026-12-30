import type { StyleProp, ViewStyle } from 'react-native'
import type { PressMovementProps } from './press-movement'

type PlateState = Pick<PressMovementProps, 'plate' | 'isPressed' | 'isDisabled'>

// The plate in the color of the moment, for a movement that only moves it.
export function readPlateLook({
  plate,
  isPressed,
  isDisabled,
}: PlateState): StyleProp<ViewStyle> {
  return [
    plate.look,
    isPressed && plate.pressedLook,
    isDisabled && plate.disabledLook,
  ]
}
