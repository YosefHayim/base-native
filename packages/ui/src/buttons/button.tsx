import { type ReactNode, useContext } from 'react'
import {
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { ButtonIcon } from './button-icon'
import {
  joinableControls,
  readJoinedButtonLook,
  SharedButtonJoint,
} from './button-joint'
import { readTouchMargin } from './button-touch'
import { Liquid } from './press-movements/liquid'
import type {
  ButtonPlate,
  PressMovement,
} from './press-movements/press-movement'
import { useButtonPress } from './use-button-press'
import { useMovementOfButton } from './use-press-movement'

// How every button of the app moves when it is pressed. For another movement in
// the whole app, change this one word.
const usualMovement: PressMovement = Liquid

export type ButtonVariant =
  'primary' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'

export type ButtonSize =
  'md' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'

interface VariantColors {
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

function describeVariants(
  design: Design,
): Record<ButtonVariant, VariantColors> {
  return {
    primary: {
      color: design.primary,
      pressedColor: design.primaryPressed,
      disabledColor: design.secondary,
      labelColor: design.primaryForeground,
      borderColor: null,
      hasPlate: true,
    },
    destructive: {
      color: design.destructive,
      pressedColor: design.destructivePressed,
      disabledColor: design.secondary,
      labelColor: design.destructiveForeground,
      borderColor: null,
      hasPlate: true,
    },
    outline: {
      color: design.background,
      pressedColor: design.accent,
      disabledColor: design.background,
      labelColor: design.foreground,
      borderColor: design.border,
      hasPlate: true,
    },
    secondary: {
      color: design.secondary,
      pressedColor: design.secondaryPressed,
      disabledColor: design.secondary,
      labelColor: design.secondaryForeground,
      borderColor: null,
      hasPlate: true,
    },
    ghost: {
      color: design.transparent,
      pressedColor: design.accent,
      disabledColor: design.transparent,
      labelColor: design.foreground,
      borderColor: null,
      hasPlate: false,
    },
    link: {
      color: design.transparent,
      pressedColor: design.transparent,
      disabledColor: design.transparent,
      labelColor: design.primaryInk,
      borderColor: null,
      hasPlate: false,
    },
  }
}

interface SizeNumbers {
  height: number
  paddingHorizontal: number
  // Only an icon size has a width of its own.
  width?: number
}

function describeSizes(design: Design): Record<ButtonSize, SizeNumbers> {
  return {
    xs: {
      height: design.controlHeightExtraSmall,
      paddingHorizontal: design.buttonPaddingExtraSmall,
    },
    sm: {
      height: design.controlHeightSmall,
      paddingHorizontal: design.buttonPaddingSmall,
    },
    md: {
      height: design.controlHeight,
      paddingHorizontal: design.buttonPaddingHorizontal,
    },
    lg: {
      height: design.controlHeightLarge,
      paddingHorizontal: design.buttonPaddingLarge,
    },
    'icon-xs': describeIconSize(design.controlHeightExtraSmall),
    'icon-sm': describeIconSize(design.controlHeightSmall),
    icon: describeIconSize(design.controlHeight),
    'icon-lg': describeIconSize(design.controlHeightLarge),
  }
}

function describeIconSize(side: number): SizeNumbers {
  return { width: side, height: side, paddingHorizontal: 0 }
}

export interface ButtonProps
  extends Pick<
    PressableProps,
    | 'accessibilityHint'
    | 'accessibilityLabel'
    | 'aria-busy'
    | 'focusable'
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

interface PressState {
  pressed: boolean
}

export function Button({
  label,
  icon,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled: isDisabled = false,
  movement,
  style,
  entrance,
  blocked: isBlocked = false,
  onRefusedPress,
  renderFace,
  mark,
  accessibilityLabel,
  onPressIn,
  ...pressableProps
}: ButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const plate = useButtonPlate({ variant, size })
  const Movement = usePressMovement({ movement, variant })
  const joint = useContext(SharedButtonJoint)
  const isMotionReduced = useReducedMotion()
  const isIconOnly = icon != null && plate.width != null
  const saysWhyDisabled = isDisabled && onRefusedPress != null
  // The color of an icon can't change with the plate. It only gets paler.
  const losesItsColor = isDisabled && Movement != null && isIconOnly == false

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
      isPushed && isMotionReduced == false && styles.pressed,
      isDisabled && styles.disabled,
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
      styles.outside,
      { width: plate.width },
      isDisabled && isIconOnly && styles.disabled,
      ringLook,
    ]
  }

  function pickLabelLook({ pressed }: PressState): StyleProp<TextStyle> {
    return [
      styles.label,
      { color: plate.labelColor },
      losesItsColor && styles.drainedLabel,
      pressed && variant == 'link' && styles.linkLabelPressed,
    ]
  }

  function showIconAndLabel(state: PressState) {
    if (isIconOnly) {
      return icon
    }

    const shownLabel = (
      <Text numberOfLines={1} style={pickLabelLook(state)}>
        {label}
      </Text>
    )

    if (icon == null) {
      return shownLabel
    }

    return (
      <View style={styles.iconAndLabel}>
        <ButtonIcon
          icon={icon}
          isDrained={losesItsColor}
          isOnColoredPlate={variant == 'primary' || variant == 'destructive'}
          plate={plate}
          saysWhyDisabled={saysWhyDisabled}
        />
        {shownLabel}
      </View>
    )
  }

  function showFace(state: PressState) {
    const iconAndLabel = showIconAndLabel(state)
    const face = renderFace?.(iconAndLabel) ?? iconAndLabel

    if (Movement == null) {
      return face
    }

    return (
      <Movement
        isDisabled={losesItsColor}
        isPressed={isGivingWay(state)}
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

// The movement this button really has, or null when it stays still.
export function usePressMovement({
  movement,
  variant,
}: Pick<ButtonProps, 'movement' | 'variant'>): PressMovement | null {
  return useMovementOfButton({ movement, variant, usualMovement })
}

// The plate of a button, for whatever is drawn on it or beside it.
export function useButtonPlate({
  variant = 'primary',
  size = 'md',
}: Pick<ButtonProps, 'variant' | 'size'>): ButtonPlate {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const colors = useStyles(describeVariants)[variant]
  const numbers = useStyles(describeSizes)[size]
  const { borderColor, color, disabledColor, pressedColor } = colors

  return {
    ...colors,
    ...numbers,
    corner: design.radiusMedium,
    look: [
      styles.plate,
      numbers,
      { backgroundColor: color },
      borderColor != null && [styles.lined, { borderColor }],
    ],
    pressedLook: { backgroundColor: pressedColor },
    disabledLook: { backgroundColor: disabledColor },
  }
}

export function readButtonHeight(design: Design, size: ButtonSize = 'md') {
  return describeSizes(design)[size].height
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      alignItems: 'center',
      justifyContent: 'center',
    },
    lined: {
      borderWidth: 1,
    },
    // A movement draws the plate. This keeps its place and has the focus ring.
    outside: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    drainedLabel: {
      color: design.mutedForeground,
    },
    linkLabelPressed: {
      textDecorationLine: 'underline',
    },
    iconAndLabel: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
prepareStyles(describeVariants)
prepareStyles(describeSizes)
joinableControls.set(Button, readButtonHeight)
