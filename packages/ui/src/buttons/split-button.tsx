import { useRef } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { type SplitButtonAction, SplitButtonMenu } from './split-button-menu'

export type { SplitButtonAction } from './split-button-menu'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    splitButton: SplitButtonWords
  }
}

interface SplitButtonWords {
  moreOptions: string
}

const englishWords = {
  // Only heard, with a screen reader.
  moreOptions: 'More options',
}

export type SplitButtonVariant =
  'primary' | 'secondary' | 'outline' | 'destructive'

export type SplitButtonSize = 'sm' | 'md' | 'lg'

interface SplitButtonProps {
  label: string
  onPress: () => void
  actions: readonly SplitButtonAction[]
  words?: SomeWords<SplitButtonWords>
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  variant?: SplitButtonVariant
  size?: SplitButtonSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface Paints {
  plate: string
  pressed: string
  ink: string
  seam: string
  border: string
}

export function SplitButton({
  label,
  onPress,
  actions,
  words: passedWords,
  open,
  defaultOpen = false,
  onOpenChange,
  variant = 'primary',
  size = 'md',
  disabled = false,
  style,
  entrance,
}: SplitButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useWords('splitButton', englishWords, passedWords)
  const isMotionReduced = useReducedMotion()
  const buttonRef = useRef<ViewInstance>(null)
  const arrowRef = useRef<ViewInstance>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  // -1 is pressed at its start, 1 at its end.
  const lean = useAnimatedValue(0)

  const paints = pickPaints(variant, design)
  const { height, padding } = readMeasures(size, design)
  const bodyPaint = {
    height,
    backgroundColor: paints.plate,
    borderColor: paints.border,
  }

  function leanTo(side: number) {
    if (isMotionReduced) {
      return
    }

    const spring = Animated.spring(lean, {
      toValue: side,
      speed: 26,
      bounciness: 7,
      useNativeDriver: canUseNativeDriver(),
    })

    spring.start()
  }

  function leanToStart() {
    leanTo(-1)
  }

  function leanToEnd() {
    leanTo(1)
  }

  function standStraight() {
    leanTo(0)
  }

  function openMenu() {
    changeOpen(true)
  }

  function closeMenu() {
    changeOpen(false)
  }

  // The focus ring lies on the plate, so it has the color of the words there.
  const halfLook = [styles.half, { outlineColor: paints.ink }]

  function paintHalf({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [halfLook, { backgroundColor: paints.pressed }]
    }

    return halfLook
  }

  function paintMainHalf(state: PressableStateCallbackType) {
    return [paintHalf(state), styles.main, { paddingHorizontal: padding }]
  }

  function paintMenuHalf(state: PressableStateCallbackType) {
    return [paintHalf(state), { width: height }]
  }

  const touchMargin = Math.max((COMFORTABLE_TOUCH_HEIGHT - height) / 2, 0)

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <Animated.View
        style={[
          styles.body,
          bodyPaint,
          disabled && styles.disabled,
          describeLean(lean),
        ]}
      >
        <View collapsable={false} ref={buttonRef} style={styles.halves}>
          <Pressable
            accessibilityRole="button"
            aria-disabled={disabled}
            disabled={disabled}
            hitSlop={{ top: touchMargin, bottom: touchMargin }}
            onPress={onPress}
            onPressIn={leanToStart}
            onPressOut={standStraight}
            style={paintMainHalf}
          >
            <Text
              numberOfLines={1}
              style={[styles.label, { color: paints.ink }]}
            >
              {label}
            </Text>
          </Pressable>

          <View style={[styles.seam, { backgroundColor: paints.seam }]} />

          <Pressable
            accessibilityLabel={words.moreOptions}
            accessibilityRole="button"
            aria-disabled={disabled}
            aria-expanded={isOpen}
            aria-haspopup="menu"
            disabled={disabled}
            hitSlop={{ top: touchMargin, bottom: touchMargin }}
            onPress={openMenu}
            onPressIn={leanToEnd}
            onPressOut={standStraight}
            ref={arrowRef}
            style={paintMenuHalf}
          >
            <Arrow color={paints.ink} isOpen={isOpen} />
          </Pressable>
        </View>
      </Animated.View>

      <SplitButtonMenu
        actions={actions}
        arrowRef={arrowRef}
        buttonRef={buttonRef}
        isOpen={isOpen}
        label={words.moreOptions}
        onClose={closeMenu}
      />
    </Entrance>
  )
}

interface ArrowProps {
  color: string
  isOpen: boolean
}

function Arrow({ color, isOpen }: ArrowProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={isOpen && styles.arrowUp}>
      <ChevronDownIcon color={color} height={16} width={16} />
    </View>
  )
}

// One stiff body: pressed at one end, that end goes down and the other comes up.
function describeLean(lean: Animated.Value) {
  const rotateY = lean.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-7deg', '7deg'],
  })

  const scale = lean.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [0.985, 1, 0.985],
  })

  return { transform: [{ perspective: 700 }, { rotateY }, { scale }] }
}

function readMeasures(size: SplitButtonSize, design: Design) {
  switch (size) {
    case 'sm':
      return {
        height: design.controlHeightSmall,
        padding: design.buttonPaddingSmall,
      }

    case 'md':
      return {
        height: design.controlHeight,
        padding: design.buttonPaddingHorizontal,
      }

    case 'lg':
      return {
        height: design.controlHeightLarge,
        padding: design.buttonPaddingLarge,
      }
  }
}

function pickPaints(variant: SplitButtonVariant, design: Design): Paints {
  switch (variant) {
    case 'primary':
      return {
        plate: design.primary,
        pressed: design.primaryPanel,
        ink: design.primaryForeground,
        seam: design.primaryForeground,
        border: design.transparent,
      }

    case 'secondary':
      return {
        plate: design.secondary,
        pressed: design.secondaryPressed,
        ink: design.secondaryForeground,
        seam: design.secondaryForeground,
        border: design.transparent,
      }

    case 'outline':
      return {
        plate: design.background,
        pressed: design.accent,
        ink: design.foreground,
        seam: design.foreground,
        border: design.border,
      }

    case 'destructive':
      return {
        plate: design.destructive,
        pressed: design.destructivePressed,
        ink: design.destructiveForeground,
        seam: design.destructiveForeground,
        border: design.transparent,
      }
  }
}

const COMFORTABLE_TOUCH_HEIGHT = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    body: {
      overflow: 'hidden',
      borderWidth: 1,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    halves: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    half: {
      alignItems: 'center',
      justifyContent: 'center',
      // The body cuts off what lies outside, so the focus ring goes inside.
      outlineOffset: -3,
    },
    main: {
      flexGrow: 1,
      flexShrink: 1,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    seam: {
      width: 1,
      marginVertical: 8,
      opacity: 0.22,
    },
    arrowUp: {
      transform: [{ rotate: '180deg' }],
    },
  })

  return styles
}

prepareStyles(createStyles)
