import { createContext, memo, type ReactNode, useContext } from 'react'
import {
  type ColorValue,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import type {
  ButtonPlate,
  PressMovement,
} from '../press-movements/press-movement'
import type { ButtonVariant } from './button'
import { readJoinedButtonLook, SharedButtonJoint } from './joint'
import type { ButtonLooks, ButtonProps } from './parts'
import { type LatestPress, readTouchMargin, useButtonPress } from './touch'

interface ButtonState extends Pick<ButtonProps, 'icon' | 'label' | 'mark'> {
  // The icon and the label, with whatever a part around the button adds.
  face: ReactNode
  variant: ButtonVariant
  plate: ButtonPlate
  looks: ButtonLooks
  isIconOnly: boolean
  losesItsColor: boolean
  saysWhyDisabled: boolean
}

export const SharedButton = createContext<ButtonState | null>(null)
// By itself, so that a new label doesn't draw what only needs the style.
export const SharedButtonStyle = createContext<StyleProp<ViewStyle>>(null)
export const SharedIsPressed = createContext(false)

export function useButtonState(): ButtonState {
  const button = useContext(SharedButton)

  if (button == null) {
    throw new Error('A part of a button stands inside a ButtonBox.')
  }

  return button
}

interface PressableBoxProps
  extends Pick<
    ButtonProps,
    | 'accessibilityHint'
    | 'accessibilityLabel'
    | 'aria-busy'
    | 'entrance'
    | 'focusable'
    | 'onLongPress'
    | 'testID'
  > {
  plate: ButtonPlate
  // The movement the button really has, or null when it stays still.
  movement: PressMovement | null
  latestPress: LatestPress
  isBlocked: boolean
  isDisabled: boolean
  isIconOnly: boolean
  losesItsColor: boolean
  saysWhyDisabled: boolean
  pressedLook: ButtonLooks['pressed']
  disabledLook: ButtonLooks['disabled']
  outsideLook: ButtonLooks['outside']
  // The focus ring, when the app gives it a color of its own.
  ringColor: ColorValue | undefined
}

interface PressState {
  pressed: boolean
}

// The plate of a button, its movement and the press: most of the work of a button.
// memo skips all of it when no prop is new, so a page with hundreds of buttons
// stays quick. Never pass the label, the icon, the mark or the style as a prop:
// they are new in nearly every drawing, and memo would skip nothing. One prop can
// still be new each time: an onLongPress that an app writes inline, or the one a
// tooltip always gives its button. Such a button is drawn whole, as before.
export const PressableBox = memo(function PressableBox({
  plate,
  movement: Movement,
  latestPress,
  isBlocked,
  isDisabled,
  isIconOnly,
  losesItsColor,
  saysWhyDisabled,
  pressedLook,
  disabledLook,
  outsideLook,
  ringColor,
  entrance,
  ...pressableProps
}: PressableBoxProps) {
  const design = useDesign()
  const joint = useContext(SharedButtonJoint)
  const isMotionReduced = useReducedMotion()
  const ringLook = ringColor != null && { outlineColor: ringColor }

  // A button that says why it is disabled still takes the press. A false here
  // would tell a phone that it is not disabled, so it says nothing instead.
  const locksPress = (isDisabled && saysWhyDisabled == false) || undefined

  const { node, touch, nudge, handlePressIn, handlePress, refuseAndPassOn } =
    useButtonPress({
      plate,
      isDisabled,
      isBlocked,
      followsFinger: Movement != null,
      latestPress,
    })

  function isGivingWay({ pressed }: PressState): boolean {
    return pressed && isDisabled == false && isBlocked == false
  }

  // Without a movement the button wears the plate itself.
  function pickStillLook(state: PressState): StyleProp<ViewStyle> {
    const isPushed = isGivingWay(state)
    const joinedLook =
      joint != null &&
      readJoinedButtonLook({
        joint,
        design,
        height: plate.height,
        labelColor: plate.labelColor,
      })

    return [
      plate.look,
      isPushed && plate.pressedLook,
      isPushed && isMotionReduced == false && pressedLook,
      isDisabled && disabledLook,
      joinedLook,
    ]
  }

  function pickPressableLook(state: PressState): StyleProp<ViewStyle> {
    if (Movement == null) {
      return [pickStillLook(state), ringLook]
    }

    return [
      outsideLook,
      { width: plate.width },
      isDisabled && isIconOnly && disabledLook,
      ringLook,
    ]
  }

  function showFace(state: PressState): ReactNode {
    const face = (
      <SharedIsPressed value={state.pressed}>
        <ButtonFace />
      </SharedIsPressed>
    )

    if (Movement == null) {
      return face
    }

    return (
      <Movement
        isDisabled={losesItsColor}
        isPressed={isGivingWay(state)}
        isSeeThrough={isDisabled && isIconOnly}
        nudge={nudge}
        plate={plate}
        touch={touch}
      >
        {face}
      </Movement>
    )
  }

  // The mark comes first, so nothing on its way to it hides the words.
  function renderContents(state: PressState) {
    return (
      <>
        <ButtonMark />
        {showFace(state)}
      </>
    )
  }

  return (
    <ButtonEntrance entrance={entrance}>
      <Pressable
        accessibilityRole="button"
        aria-disabled={isDisabled}
        disabled={locksPress}
        hitSlop={readTouchMargin(plate.height)}
        onPress={handlePress}
        onPressIn={handlePressIn}
        ref={node}
        style={pickPressableLook}
        {...pressableProps}
      >
        {renderContents}
      </Pressable>

      {Movement != null && isDisabled && saysWhyDisabled == false && (
        <View
          aria-hidden={true}
          onStartShouldSetResponder={refuseAndPassOn}
          style={StyleSheet.absoluteFill}
        />
      )}
    </ButtonEntrance>
  )
})

interface ButtonEntranceProps {
  entrance: EntrancePreset | undefined
  children: ReactNode
}

function ButtonEntrance({ entrance, children }: ButtonEntranceProps) {
  const style = useContext(SharedButtonStyle)

  return (
    <Entrance preset={entrance} style={style}>
      {children}
    </Entrance>
  )
}

function ButtonMark() {
  return useButtonState().mark
}

function ButtonFace() {
  return useButtonState().face
}
