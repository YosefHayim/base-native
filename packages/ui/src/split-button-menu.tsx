import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  I18nManager,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  type PressableInstance,
  type PressableStateCallbackType,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'

import { useDirection } from './direction'
import { Icon, type IconName } from './icon'
import { canUseNativeDriver } from './native-driver'
import { pickNextRow, placeMenu, type ScreenFrame } from './split-button-place'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export interface SplitButtonAction {
  label: string
  onPress?: () => void
  description?: string
  icon?: IconName
  selected?: boolean
  destructive?: boolean
  disabled?: boolean
}

interface SplitButtonMenuProps {
  actions: readonly SplitButtonAction[]
  button: ScreenFrame | null
  isOpen: boolean
  label: string
  onClose: () => void
}

interface MenuRowProps {
  action: SplitButtonAction
  onChoose: () => void
  onFocus: () => void
  rememberRow: (row: PressableInstance | null) => void
}

export function SplitButtonMenu({
  actions,
  button,
  isOpen,
  label,
  onClose,
}: SplitButtonMenuProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const screen = useWindowDimensions()
  const [menuHeight, setMenuHeight] = useState(0)
  const { growth, isDrawn } = useGrowth(isOpen)
  const rows = useRef(new Map<number, PressableInstance>())
  const focusedRow = useRef(0)
  const isPlaced = menuHeight > 0

  useEffect(
    function focusFirstRow() {
      if (isPlaced && Platform.OS == 'web') {
        rows.current.get(0)?.focus()
      }
    },
    [isPlaced],
  )

  if (isDrawn == false || button == null) {
    return null
  }

  const place = placeMenu({
    button,
    menuHeight,
    screenWidth: screen.width,
    screenHeight: screen.height,
    isRightToLeft,
  })

  function rememberHeight(event: LayoutChangeEvent) {
    setMenuHeight(event.nativeEvent.layout.height)
  }

  function walkWithKeys(event: KeyDownEvent) {
    const nextRow = pickNextRow({
      key: event.nativeEvent.key,
      currentRow: focusedRow.current,
      isDisabledByRow: actions.map(function isBlocked(action) {
        return action.disabled == true
      }),
    })

    if (nextRow != null) {
      event.preventDefault()
      rows.current.get(nextRow)?.focus()
    }
  }

  // It grows out of the corner that touches the arrow.
  const growthLook = {
    opacity: growth.interpolate({
      inputRange: [0, 0.6],
      outputRange: [0, 1],
      extrapolate: 'clamp',
    }),
    transform: [
      {
        scale: growth.interpolate({
          inputRange: [0, 1],
          outputRange: [0.82, 1],
        }),
      },
    ],
    transformOrigin: pickCorner(place.opensUp, isRightToLeft),
  }

  const menuPlace = {
    left: place.left,
    top: place.top,
    width: place.width,
    maxHeight: place.maxHeight,
  }

  return (
    <Modal animationType="none" onRequestClose={onClose} transparent visible>
      <Pressable aria-hidden onPress={onClose} style={looks.outside} />

      <Animated.View
        accessibilityLabel={label}
        accessibilityRole="menu"
        onKeyDown={walkWithKeys}
        onLayout={rememberHeight}
        style={[looks.menu, menuPlace, growthLook]}
      >
        <ScrollView bounces={false}>
          {actions.map(function showAction(action, row) {
            return (
              <MenuRow
                action={action}
                key={action.label}
                onChoose={function choose() {
                  onClose()
                  action.onPress?.()
                }}
                onFocus={function rememberFocus() {
                  focusedRow.current = row
                }}
                rememberRow={function rememberRow(pressable) {
                  if (pressable == null) {
                    rows.current.delete(row)
                    return
                  }

                  rows.current.set(row, pressable)
                }}
              />
            )
          })}
        </ScrollView>
      </Animated.View>
    </Modal>
  )
}

function MenuRow({ action, onChoose, onFocus, rememberRow }: MenuRowProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const isSelected = action.selected == true
  const isDisabled = action.disabled == true

  let ink = theme.foreground

  if (action.destructive) {
    ink = theme.destructive
  }

  function paintRow({ pressed }: PressableStateCallbackType) {
    return [
      looks.row,
      pressed && looks.pressedRow,
      isDisabled && looks.disabled,
    ]
  }

  return (
    <Pressable
      accessibilityRole="menuitem"
      accessibilityState={{ disabled: isDisabled, selected: isSelected }}
      disabled={isDisabled}
      onFocus={onFocus}
      onPress={onChoose}
      ref={rememberRow}
      style={paintRow}
    >
      {action.icon != null && (
        <View style={looks.icon}>
          <Icon color={ink} height={18} name={action.icon} width={18} />
        </View>
      )}

      <View style={looks.words}>
        <Text style={[looks.label, { color: ink }]}>{action.label}</Text>
        {action.description != null && (
          <Text style={looks.description}>{action.description}</Text>
        )}
      </View>

      {isSelected && (
        <View style={looks.icon}>
          <Icon color={theme.primaryInk} height={18} name="check" width={18} />
        </View>
      )}
    </Pressable>
  )
}

// The menu stays drawn until it has gone back into the button.
function useGrowth(isOpen: boolean) {
  const isMotionReduced = useReducedMotion()
  const [isDrawn, setIsDrawn] = useState(isOpen)
  const [growth] = useState(function createGrowth() {
    return new Animated.Value(0)
  })

  if (isOpen && isDrawn == false) {
    setIsDrawn(true)
  }

  useEffect(
    function growOrShrink() {
      let milliseconds = SHRINK_MILLISECONDS

      if (isOpen) {
        milliseconds = GROW_MILLISECONDS
      }

      const change = Animated.timing(growth, {
        toValue: Number(isOpen),
        duration: pickMotionMilliseconds(isMotionReduced, milliseconds),
        easing: Easing.bezier(0.2, 0.9, 0.2, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      change.start(function stopDrawing({ finished }) {
        if (finished && isOpen == false) {
          setIsDrawn(false)
        }
      })
    },
    [growth, isMotionReduced, isOpen],
  )

  return { growth, isDrawn }
}

function pickCorner(opensUp: boolean, isRightToLeft: boolean): string {
  let side = 'right'

  if (isRightToLeft) {
    side = 'left'
  }

  if (opensUp) {
    return `${side} bottom`
  }

  return `${side} top`
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const GROW_MILLISECONDS = 240
const SHRINK_MILLISECONDS = 130

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    outside: {
      ...StyleSheet.absoluteFill,
    },
    menu: {
      position: 'absolute',
      padding: theme.captionGap,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
      boxShadow: theme.panelShadow,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.actionGap + 2,
      minHeight: 40,
      paddingHorizontal: theme.actionGap + 2,
      paddingVertical: theme.actionGap + 2,
      borderRadius: theme.radiusMedium,
      outlineOffset: -2,
    },
    pressedRow: {
      backgroundColor: theme.accent,
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
    icon: {
      height: 20,
      justifyContent: 'center',
    },
    words: {
      flex: 1,
      alignItems: 'flex-start',
      gap: 2,
    },
    label: {
      fontSize: theme.labelSize,
      fontWeight: '500',
      lineHeight: 20,
    },
    description: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize - 1,
      lineHeight: 18,
    },
  })

  return looks
}

prepareLooks(describeLooks)
