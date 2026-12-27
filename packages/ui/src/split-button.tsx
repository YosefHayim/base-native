import { useRef, useState } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { Icon } from './icon'
import { canUseNativeDriver } from './native-driver'
import { type SplitButtonAction, SplitButtonMenu } from './split-button-menu'
import type { ScreenFrame } from './split-button-place'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { useControlledOpen } from './use-controlled-open'
import { useReducedMotion } from './use-reduced-motion'

export type { SplitButtonAction } from './split-button-menu'

export type SplitButtonVariant =
  'primary' | 'secondary' | 'outline' | 'destructive'

export type SplitButtonSize = 'sm' | 'md' | 'lg'

interface SplitButtonProps {
  label: string
  onPress: () => void
  actions: readonly SplitButtonAction[]
  menuLabel?: string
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
  menuLabel = 'More options',
  open,
  defaultOpen = false,
  onOpenChange,
  variant = 'primary',
  size = 'md',
  disabled = false,
  style,
  entrance = 'rise',
}: SplitButtonProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const body = useRef<ViewInstance>(null)
  const [bodyFrame, setBodyFrame] = useState<ScreenFrame | null>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  // -1 is pressed at its start, 1 at its end.
  const [lean] = useState(function createLean() {
    return new Animated.Value(0)
  })

  const paints = pickPaints(variant, theme)
  const { height, padding } = readMeasures(size, theme)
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

  // The menu opens where the button is now, also after the page was scrolled.
  function measureBody() {
    body.current?.measureInWindow(
      function rememberFrame(left, top, width, frameHeight) {
        setBodyFrame({ left, top, width, height: frameHeight })
      },
    )
  }

  function openMenu() {
    measureBody()
    changeOpen(true)
  }

  function closeMenu() {
    changeOpen(false)
  }

  function paintHalf({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [looks.half, { backgroundColor: paints.pressed }]
    }

    return looks.half
  }

  function paintMainHalf(state: PressableStateCallbackType) {
    return [paintHalf(state), looks.main, { paddingHorizontal: padding }]
  }

  function paintMenuHalf(state: PressableStateCallbackType) {
    return [paintHalf(state), { width: height }]
  }

  const touchMargin = Math.max((COMFORTABLE_TOUCH_HEIGHT - height) / 2, 0)

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <Animated.View
        style={[
          looks.body,
          bodyPaint,
          disabled && looks.disabled,
          describeLean(lean),
        ]}
      >
        <View
          collapsable={false}
          onLayout={measureBody}
          ref={body}
          style={looks.halves}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            hitSlop={{ top: touchMargin, bottom: touchMargin }}
            onPress={onPress}
            onPressIn={leanToStart}
            onPressOut={standStraight}
            style={paintMainHalf}
          >
            <Text
              numberOfLines={1}
              style={[looks.label, { color: paints.ink }]}
            >
              {label}
            </Text>
          </Pressable>

          <View style={[looks.seam, { backgroundColor: paints.seam }]} />

          <Pressable
            accessibilityLabel={menuLabel}
            accessibilityRole="button"
            accessibilityState={{ disabled, expanded: isOpen }}
            aria-expanded={isOpen}
            aria-haspopup="menu"
            disabled={disabled}
            hitSlop={{ top: touchMargin, bottom: touchMargin }}
            onPress={openMenu}
            onPressIn={leanToEnd}
            onPressOut={standStraight}
            style={paintMenuHalf}
          >
            <Arrow color={paints.ink} isOpen={isOpen} />
          </Pressable>
        </View>
      </Animated.View>

      <SplitButtonMenu
        actions={actions}
        button={bodyFrame}
        isOpen={isOpen}
        label={menuLabel}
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
  const looks = useLooks(describeLooks)

  return (
    <View style={isOpen && looks.arrowUp}>
      <Icon color={color} height={16} name="chevron-down" width={16} />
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

function readMeasures(size: SplitButtonSize, theme: Theme) {
  switch (size) {
    case 'sm':
      return {
        height: theme.controlHeightSmall,
        padding: theme.buttonPaddingSmall,
      }

    case 'md':
      return {
        height: theme.controlHeight,
        padding: theme.buttonPaddingHorizontal,
      }

    case 'lg':
      return {
        height: theme.controlHeightLarge,
        padding: theme.buttonPaddingLarge,
      }
  }
}

function pickPaints(variant: SplitButtonVariant, theme: Theme): Paints {
  switch (variant) {
    case 'primary':
      return {
        plate: theme.primary,
        pressed: theme.primaryPanel,
        ink: theme.primaryForeground,
        seam: theme.primaryForeground,
        border: theme.transparent,
      }

    case 'secondary':
      return {
        plate: theme.secondary,
        pressed: theme.secondaryPressed,
        ink: theme.secondaryForeground,
        seam: theme.secondaryForeground,
        border: theme.transparent,
      }

    case 'outline':
      return {
        plate: theme.background,
        pressed: theme.accent,
        ink: theme.foreground,
        seam: theme.foreground,
        border: theme.border,
      }

    case 'destructive':
      return {
        plate: theme.destructive,
        pressed: theme.destructivePressed,
        ink: theme.destructiveForeground,
        seam: theme.destructiveForeground,
        border: theme.transparent,
      }
  }
}

const COMFORTABLE_TOUCH_HEIGHT = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    outside: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    body: {
      overflow: 'hidden',
      borderWidth: 1,
      borderRadius: theme.radiusMedium,
      borderCurve: 'continuous',
    },
    disabled: {
      opacity: theme.disabledOpacity,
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
      fontSize: theme.labelSize,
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

  return looks
}

prepareLooks(describeLooks)
