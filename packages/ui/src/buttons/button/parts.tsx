// How a button works. How it looks is in button.tsx.
import { createContext, type ReactNode, useContext } from 'react'
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../../design/design-provider'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import type {
  ButtonPlate,
  PressMovement,
} from '../press-movements/press-movement'
import { useButtonPress } from '../use-button-press'
import type { ButtonSize, ButtonVariant } from './button'
import { ButtonIcon } from './icon'
import { readJoinedButtonLook, SharedButtonJoint } from './joint'
import { readTouchMargin } from './touch'

export interface ButtonProps
  extends Pick<
    PressableProps,
    | 'accessibilityHint'
    | 'accessibilityLabel'
    | 'aria-busy'
    | 'focusable'
    | 'onLongPress'
    | 'onPressIn'
    | 'testID'
  > {
  label: string
  // Before the label. An icon size shows only the icon, and the label is said.
  icon?: ReactNode
  onPress?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  // How this button moves when it is pressed. Null keeps it still.
  movement?: PressMovement | null | undefined
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  // The rest is for a part built around a button, such as StatusButton.
  // Takes no press for the moment, and looks as always.
  blocked?: boolean
  // Called for a press while it is disabled. With it, a keyboard and a screen
  // reader still reach the button, and a lock takes the place of its icon.
  onRefusedPress?: (() => void) | undefined
  // Puts something around the icon and the label.
  renderFace?: ((iconAndLabel: ReactNode) => ReactNode) | undefined
  // Stands at the edge of the button and not on its face, such as a count.
  mark?: ReactNode
}

// The colours of one variant. button.tsx says which they are.
export interface VariantColors {
  color: string
  pressedColor: string
  // Once the color has run out of a disabled button.
  disabledColor: string
  labelColor: string
  // Null when the plate has no line around it.
  borderColor: string | null
  // False when only the words are seen at rest.
  hasPlate: boolean
}

export interface SizeNumbers {
  height: number
  paddingHorizontal: number
  // Only an icon size has a width of its own.
  width?: number
}

interface ButtonLooks {
  pressed: StyleProp<ViewStyle>
  disabled: ViewStyle
  outside: ViewStyle
  drainedLabel: TextStyle
  linkLabelPressed: TextStyle
}

interface ButtonBoxProps extends Omit<ButtonProps, 'size' | 'movement'> {
  variant: ButtonVariant
  plate: ButtonPlate
  // The movement the button really has, or null when it stays still.
  movement: PressMovement | null
  looks: ButtonLooks
  children: ReactNode
}

interface ButtonState {
  icon: ReactNode
  label: string
  variant: ButtonVariant
  plate: ButtonPlate
  looks: ButtonLooks
  isIconOnly: boolean
  isPressed: boolean
  losesItsColor: boolean
  saysWhyDisabled: boolean
}

interface PressState {
  pressed: boolean
}

const SharedButton = createContext<ButtonState | null>(null)

function useButtonState(): ButtonState {
  const button = useContext(SharedButton)

  if (button == null) {
    throw new Error('A part of a button stands inside a ButtonBox.')
  }

  return button
}

export function ButtonBox({
  label,
  icon,
  onPress,
  variant,
  plate,
  movement: Movement,
  looks,
  disabled: isDisabled = false,
  style,
  entrance,
  blocked: isBlocked = false,
  onRefusedPress,
  renderFace,
  mark,
  accessibilityLabel,
  onPressIn,
  children,
  ...pressableProps
}: ButtonBoxProps) {
  const design = useDesign()
  const joint = useContext(SharedButtonJoint)
  const isMotionReduced = useReducedMotion()
  const isIconOnly = icon != null && plate.width != null
  const saysWhyDisabled = isDisabled && onRefusedPress != null
  // The color of an icon can't change with the plate. It only gets paler.
  const losesItsColor = isDisabled && Movement != null && isIconOnly == false
  // The color of an icon can't run out, so the whole button fades instead.
  const isFadedWhole = isDisabled && isIconOnly

  // A button that says why it is disabled still takes the press. A false here
  // would tell a phone that it is not disabled, so it says nothing instead.
  const locksPress = (isDisabled && saysWhyDisabled == false) || undefined

  const { node, touch, nudge, handlePressIn, handlePress, refuseAndPassOn } =
    useButtonPress({
      plate,
      isDisabled,
      isBlocked,
      followsFinger: Movement != null,
      onPress,
      onPressIn,
      onRefusedPress,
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
      isPushed && isMotionReduced == false && looks.pressed,
      isDisabled && looks.disabled,
      joinedLook,
    ]
  }

  function pickPressableLook(state: PressState): StyleProp<ViewStyle> {
    // On a dark or colored ground the app gives the ring its color with the style.
    const { outlineColor } = StyleSheet.flatten(style) ?? {}
    const ringLook = outlineColor != null && { outlineColor }

    if (Movement == null) {
      return [pickStillLook(state), ringLook]
    }

    return [
      looks.outside,
      { width: plate.width },
      isFadedWhole && looks.disabled,
      ringLook,
    ]
  }

  function showFace(state: PressState) {
    const iconAndLabel = (
      <SharedButton
        value={{
          icon,
          label,
          variant,
          plate,
          looks,
          isIconOnly,
          isPressed: state.pressed,
          losesItsColor,
          saysWhyDisabled,
        }}
      >
        {children}
      </SharedButton>
    )
    const face = renderFace?.(iconAndLabel) ?? iconAndLabel

    if (Movement == null) {
      return face
    }

    return (
      <Movement
        isDisabled={losesItsColor}
        isPressed={isGivingWay(state)}
        isSeeThrough={isFadedWhole}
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
        {mark}
        {showFace(state)}
      </>
    )
  }

  let spokenLabel = accessibilityLabel

  if (isIconOnly) {
    spokenLabel ??= label
  }

  return (
    <Entrance preset={entrance} style={style}>
      <Pressable
        accessibilityLabel={spokenLabel}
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
    </Entrance>
  )
}

// Puts the icon and the label beside each other. One of the two stands alone.
export function ButtonRow({
  style,
  children,
}: {
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const { icon, isIconOnly } = useButtonState()

  if (icon == null || isIconOnly) {
    return children
  }

  return <View style={style}>{children}</View>
}

export function ButtonFaceIcon() {
  const { icon, variant, plate, isIconOnly, losesItsColor, saysWhyDisabled } =
    useButtonState()

  if (icon == null) {
    return null
  }

  if (isIconOnly) {
    return icon
  }

  return (
    <ButtonIcon
      icon={icon}
      isDrained={losesItsColor}
      isOnColoredPlate={variant == 'primary' || variant == 'destructive'}
      plate={plate}
      saysWhyDisabled={saysWhyDisabled}
    />
  )
}

export function ButtonLabel({ style }: { style: StyleProp<TextStyle> }) {
  const { label, variant, plate, looks, isIconOnly, isPressed, losesItsColor } =
    useButtonState()

  if (isIconOnly) {
    return null
  }

  return (
    <Text
      numberOfLines={1}
      style={[
        style,
        { color: plate.labelColor },
        losesItsColor && looks.drainedLabel,
        isPressed && variant == 'link' && looks.linkLabelPressed,
      ]}
    >
      {label}
    </Text>
  )
}
