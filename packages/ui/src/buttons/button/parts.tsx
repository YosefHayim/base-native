// How a button works. How it looks is in button.tsx.
import { type ReactNode, useContext } from 'react'
import {
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import {
  type ButtonPlate,
  type PressMovement,
  SharedIsPlateDrained,
} from '../press-movements/press-movement'
import type { ButtonSize, ButtonVariant } from './button'
import { ButtonIcon, UnreadIcon } from './icon'
import {
  PressableBox,
  SharedButton,
  SharedButtonStyle,
  SharedIsPressed,
  useButtonState,
} from './pressable-box'
import { useLatestPress } from './touch'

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

export interface ButtonLooks {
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

// A button often changes only its label, icon, mark, style or onPress. Those are
// shared here, and just the part that shows one draws again. PressableBox, which
// has the most to do, gets only what seldom changes.
export function ButtonBox({
  label,
  icon,
  onPress,
  variant,
  plate,
  movement,
  looks,
  disabled: isDisabled = false,
  style,
  blocked: isBlocked = false,
  onRefusedPress,
  renderFace,
  mark,
  accessibilityLabel,
  onPressIn,
  children,
  ...pressableProps
}: ButtonBoxProps) {
  const latestPress = useLatestPress({ onPress, onPressIn, onRefusedPress })
  // On a dark or colored ground the app gives the ring its color with the style.
  const { outlineColor: ringColor } = StyleSheet.flatten(style) ?? {}
  const isIconOnly = icon != null && plate.width != null
  const saysWhyDisabled = isDisabled && onRefusedPress != null
  // The color of an icon can't change with the plate. It only gets paler.
  const losesItsColor = isDisabled && movement != null && isIconOnly == false
  let spokenLabel = accessibilityLabel

  if (isIconOnly) {
    spokenLabel ??= label
  }

  return (
    <SharedButton
      value={{
        icon,
        label,
        face: renderFace?.(children) ?? children,
        mark,
        variant,
        plate,
        looks,
        isIconOnly,
        losesItsColor,
        saysWhyDisabled,
      }}
    >
      <SharedButtonStyle value={style}>
        <PressableBox
          {...pressableProps}
          accessibilityLabel={spokenLabel}
          disabledLook={looks.disabled}
          isBlocked={isBlocked}
          isDisabled={isDisabled}
          isIconOnly={isIconOnly}
          latestPress={latestPress}
          losesItsColor={losesItsColor}
          movement={movement}
          outsideLook={looks.outside}
          plate={plate}
          pressedLook={looks.pressed}
          ringColor={ringColor}
          saysWhyDisabled={saysWhyDisabled}
        />
      </SharedButtonStyle>
    </SharedButton>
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

// The words and the icon turn pale together with the plate under them.
function useHasLostItsColor(): boolean {
  const { losesItsColor } = useButtonState()
  const isPlateDrained = useContext(SharedIsPlateDrained)

  return isPlateDrained ?? losesItsColor
}

export function ButtonFaceIcon() {
  const { icon, variant, plate, isIconOnly, saysWhyDisabled } = useButtonState()
  const hasLostItsColor = useHasLostItsColor()

  if (icon == null) {
    return null
  }

  const unreadIcon = <UnreadIcon>{icon}</UnreadIcon>

  if (isIconOnly) {
    return unreadIcon
  }

  return (
    <ButtonIcon
      icon={unreadIcon}
      isDrained={hasLostItsColor}
      isOnColoredPlate={variant == 'primary' || variant == 'destructive'}
      plate={plate}
      saysWhyDisabled={saysWhyDisabled}
    />
  )
}

export function ButtonLabel({ style }: { style: StyleProp<TextStyle> }) {
  const { label, variant, plate, looks, isIconOnly } = useButtonState()
  const hasLostItsColor = useHasLostItsColor()
  const isPressed = useContext(SharedIsPressed)

  if (isIconOnly) {
    return null
  }

  return (
    <Text
      numberOfLines={1}
      style={[
        style,
        { color: plate.labelColor },
        hasLostItsColor && looks.drainedLabel,
        isPressed && variant == 'link' && looks.linkLabelPressed,
      ]}
    >
      {label}
    </Text>
  )
}
