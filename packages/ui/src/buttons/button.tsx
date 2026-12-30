import {
  type ComponentRef,
  type ReactNode,
  useContext,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  joinableControls,
  readJoinedLook,
  SharedButtonJoint,
} from './button-joint'
import { type ButtonTouch, readButtonTouch } from './button-touch'
import { Liquid } from './press-movements/liquid'
import type {
  ButtonNudge,
  ButtonPlate,
  PressMovement,
} from './press-movements/press-movement'
import { pressedButton } from './pressed-button'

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
  const isRightToLeft = useRightToLeft()
  const node = useRef<ComponentRef<typeof View>>(null)
  const [touch, setTouch] = useState<ButtonTouch | null>(null)
  const [nudge, setNudge] = useState(NO_NUDGE)
  const isIconOnly = icon != null && plate.width != null
  const saysWhyDisabled = isDisabled && onRefusedPress != null

  // The color of an icon can't change with the plate. It only gets paler.
  const losesItsColor = isDisabled && Movement != null && isIconOnly == false

  function nudgePlate(kind: ButtonNudge['kind']) {
    setNudge(function pushAgain(lastNudge) {
      return { number: lastNudge.number + 1, kind }
    })
  }

  // A press that nobody takes still belongs to what is behind the button.
  function refuseAndPassOn() {
    nudgePlate('refusal')

    return false
  }

  function handlePressIn(event: GestureResponderEvent) {
    onPressIn?.(event)

    if (Movement == null) {
      return
    }

    const frame = node.current?.getBoundingClientRect()

    setTouch(readButtonTouch({ event, frame, isRightToLeft }))
  }

  function handlePress(event: GestureResponderEvent) {
    if (isDisabled) {
      nudgePlate('refusal')
      onRefusedPress?.()
      return
    }

    if (isBlocked || onPress == null) {
      return
    }

    // A toast that this press calls for comes out of this button.
    pressedButton.remember({
      node: event?.currentTarget,
      color: readToastColor(plate),
      radius: plate.corner,
      onDrop: function moveWithDrop(way) {
        nudgePlate(`drop-${way}`)
      },
    })

    onPress()
  }

  function isGivingWay({ pressed }: PressState): boolean {
    return pressed && isDisabled == false && isBlocked == false
  }

  // Without a movement the button wears the plate itself.
  function pickStillLook(state: PressState): StyleProp<ViewStyle> {
    return [
      plate.look,
      isGivingWay(state) && [plate.pressedLook, styles.pressed],
      isDisabled && styles.disabled,
      joint != null && [
        readJoinedLook(joint, design),
        styles.joined,
        // The group's outline takes one pixel above and one below.
        { height: plate.height - 2, outlineColor: plate.labelColor },
      ],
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

  function showIcon() {
    const hasColoredPlate = variant == 'primary' || variant == 'destructive'

    // An icon made for the colored plate can't be seen on the empty one.
    if (saysWhyDisabled || (losesItsColor && hasColoredPlate)) {
      let lockColor = plate.labelColor

      if (losesItsColor) {
        lockColor = design.mutedForeground
      }

      return (
        <View>
          <View style={styles.hiddenIcon}>{icon}</View>
          <View style={styles.lock}>
            <LockSign color={lockColor} buttonHeight={plate.height} />
          </View>
        </View>
      )
    }

    if (losesItsColor) {
      return <View style={styles.disabled}>{icon}</View>
    }

    return icon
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
        {showIcon()}
        {shownLabel}
      </View>
    )
  }

  function renderFaceOnPlate(state: PressState) {
    let face: ReactNode = showIconAndLabel(state)

    if (renderFace != null) {
      face = renderFace(face)
    }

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
        {renderFaceOnPlate(state)}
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
        {...describeDisabled(isDisabled, saysWhyDisabled)}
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

interface MovementChoice {
  movement?: PressMovement | null | undefined
  variant?: ButtonVariant | undefined
}

// The movement a button really has. Null means that it stays still: with less
// motion, as a part of a group with one shared outline, and as a link, which has
// no plate. An app with classic motion moves only where it asks for it.
export function usePressMovement({
  movement,
  variant,
}: MovementChoice): PressMovement | null {
  const { motion } = useDesign()
  const isMotionReduced = useReducedMotion()
  const isJoined = useContext(SharedButtonJoint) != null

  if (isMotionReduced || isJoined || variant == 'link') {
    return null
  }

  if (movement !== undefined) {
    return movement
  }

  if (motion.selection == 'classic') {
    return null
  }

  return usualMovement
}

interface PlateChoice {
  variant?: ButtonVariant | undefined
  size?: ButtonSize | undefined
}

// The plate of a button, for whatever is drawn on it or beside it.
export function useButtonPlate({
  variant = 'primary',
  size = 'md',
}: PlateChoice): ButtonPlate {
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

// A button that says why it is disabled still takes the press.
function describeDisabled(isDisabled: boolean, saysWhyDisabled: boolean) {
  if (saysWhyDisabled) {
    return { 'aria-disabled': true }
  }

  return { 'aria-disabled': isDisabled, disabled: isDisabled }
}

function readToastColor(plate: ButtonPlate): string | null {
  if (plate.hasPlate) {
    return plate.color
  }

  return null
}

interface LockSignProps {
  color: string
  buttonHeight: number
}

function LockSign({ color, buttonHeight }: LockSignProps) {
  const side = Math.max(Math.round(buttonHeight * 0.41), 14)

  return (
    <Svg fill="none" height={side} viewBox="0 0 18 18" width={side}>
      <Path
        d="M6 8V5.8a3 3 0 0 1 6 0V8M5.8 8h6.4a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z"
        stroke={color}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

const NO_NUDGE: ButtonNudge = { number: 0, kind: 'refusal' }

export function readButtonHeight(design: Design, size: ButtonSize = 'md') {
  return describeSizes(design)[size].height
}

const COMFORTABLE_TOUCH_HEIGHT = 44

export function readTouchMargin(buttonHeight: number) {
  if (buttonHeight >= COMFORTABLE_TOUCH_HEIGHT) {
    return 0
  }

  return (COMFORTABLE_TOUCH_HEIGHT - buttonHeight) / 2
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
    // The focus ring is drawn inward, so a neighbour can't hide it.
    joined: {
      outlineOffset: -3,
    },
    pressed: {
      transform: [{ scale: 0.98 }],
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    hiddenIcon: {
      opacity: 0,
    },
    lock: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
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
joinableControls.add(Button)
