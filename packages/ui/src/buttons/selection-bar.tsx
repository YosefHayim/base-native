import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { AnimatedText, Text } from '../words-and-labels/text'
import { listShownActions } from './selection-bar-actions'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface SelectionBarWords {
  selected: (count: number) => string
  clearSelection: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    selectionBar: SelectionBarWords
  }
}

export const englishWords = {
  selected(count: number) {
    return `${count} selected`
  },
  // Only heard, with a screen reader.
  clearSelection: 'Clear selection',
}

export interface SelectionBarAction {
  id: string
  label: string
  icon: IconName
  variant?: 'default' | 'destructive'
  disabled?: boolean
  onPress?: () => void
}

interface SelectionBarProps {
  count: number
  actions?: readonly SelectionBarAction[]
  onClear?: () => void
  words?: SomeWords<SelectionBarWords>
  style?: StyleProp<ViewStyle>
}

interface ShownCount {
  count: number
  isRising: boolean
}

interface PageKey {
  key: string
  defaultPrevented: boolean
}

// The package is built without the browser's types.
interface KeyHost {
  document: {
    addEventListener: (
      name: 'keydown',
      listener: (event: PageKey) => void,
    ) => void
    removeEventListener: (
      name: 'keydown',
      listener: (event: PageKey) => void,
    ) => void
  }
}

interface ActionTileProps {
  action: SelectionBarAction
  onPress: () => void
}

export function SelectionBar({
  count,
  actions,
  onClear,
  words: passedWords,
  style,
}: SelectionBarProps) {
  const words = useWords('selectionBar', englishWords, passedWords)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isOpen = count > 0

  const [isMounted, setIsMounted] = useState(isOpen)
  // A bar that is there from the start stands at its full height at once.
  const [skipsRise, setSkipsRise] = useState(isOpen)
  const [barHeight, setBarHeight] = useState(0)
  const [shown, setShown] = useState<ShownCount>({ count, isRising: true })
  const rise = useAnimatedValue(Number(isOpen))
  const settle = useAnimatedValue(1)
  const settledCount = useRef(count)

  if (isOpen && isMounted == false) {
    setIsMounted(true)
  }

  // While the bar leaves, it keeps the last count instead of showing zero.
  if (isOpen && count != shown.count) {
    setShown({ count, isRising: count > shown.count })
  }

  useEffect(
    function riseOrLeave() {
      const moving = Animated.timing(rise, {
        toValue: Number(isOpen),
        duration: RISE_MILLISECONDS * timeScale,
        easing: Easing.bezier(0.2, 0.9, 0.2, 1),
        // A height cannot move on the native side.
        useNativeDriver: false,
      })

      moving.start(function forgetLeftBar({ finished }) {
        if (finished && isOpen == false) {
          setIsMounted(false)
          setBarHeight(0)
          setSkipsRise(false)
        }
      })

      return function stopMoving() {
        moving.stop()
      }
    },
    [isOpen, rise, timeScale],
  )

  useLayoutEffect(
    function settleNewCount() {
      const isNewCount = settledCount.current != shown.count
      settledCount.current = shown.count

      if (isMotionReduced) {
        settle.setValue(1)
        return
      }

      if (isNewCount == false) {
        return
      }

      settle.setValue(0)

      const settling = Animated.timing(settle, {
        toValue: 1,
        duration: SETTLE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      settling.start()
    },
    [shown.count, isMotionReduced, settle, timeScale],
  )

  useEffect(
    function clearOnEscape() {
      const host: object = globalThis

      if (
        Platform.OS != 'web' ||
        isOpen == false ||
        canHearKeys(host) == false
      ) {
        return
      }

      const page = host.document

      function handleKeyDown(event: PageKey) {
        if (event.key == 'Escape' && event.defaultPrevented == false) {
          onClear?.()
        }
      }

      page.addEventListener('keydown', handleKeyDown)

      return function stopListening() {
        page.removeEventListener('keydown', handleKeyDown)
      }
    },
    [isOpen, onClear],
  )

  let spokenCount = ''

  if (isOpen) {
    spokenCount = words.selected(count)
  }

  function rememberHeight(event: LayoutChangeEvent) {
    setBarHeight(event.nativeEvent.layout.height)
  }

  function pickHeight() {
    if (barHeight > 0) {
      return rise.interpolate({
        inputRange: [0, 1],
        outputRange: [0, barHeight],
      })
    }

    if (skipsRise && isOpen) {
      return 'auto'
    }

    return 0
  }

  function pressAction(action: SelectionBarAction) {
    if (isOpen) {
      action.onPress?.()
    }
  }

  let settleFrom = SETTLE_DISTANCE

  if (shown.isRising == false) {
    settleFrom = -SETTLE_DISTANCE
  }

  const countMotion = {
    opacity: settle.interpolate({
      inputRange: [0, 1],
      outputRange: [0.4, 1],
    }),
    transform: [
      {
        translateY: settle.interpolate({
          inputRange: [0, 1],
          outputRange: [settleFrom, 0],
        }),
      },
    ],
  }

  const tiles = listShownActions(actions).map(function toTile(action) {
    function handlePress() {
      pressAction(action)
    }

    return <ActionTile action={action} key={action.id} onPress={handlePress} />
  })

  return (
    <View style={[styles.outside, style]}>
      <Announcement words={spokenCount} />

      {isMounted && (
        <Animated.View
          aria-hidden={isOpen == false}
          inert={isOpen == false}
          style={[styles.window, { height: pickHeight() }]}
        >
          <View onLayout={rememberHeight} style={styles.gutter}>
            <View style={styles.bar}>
              <View style={styles.heading}>
                <AnimatedText
                  numberOfLines={1}
                  style={[styles.count, countMotion]}
                >
                  {words.selected(shown.count)}
                </AnimatedText>

                <Pressable
                  accessibilityLabel={words.clearSelection}
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={onClear}
                  style={pickClearLook}
                >
                  <Icon
                    color={design.foreground}
                    height={16}
                    name="close"
                    width={16}
                  />
                </Pressable>
              </View>

              {tiles.length > 0 && <View style={styles.actions}>{tiles}</View>}
            </View>
          </View>
        </Animated.View>
      )}
    </View>
  )

  function pickClearLook({ pressed }: PressableStateCallbackType) {
    return [styles.clear, pressed && styles.pressed]
  }
}

function ActionTile({ action, onPress }: ActionTileProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isDisabled = action.disabled == true
  let iconInk = design.foreground

  // Only the icon is red: small red words are hard to read on a dark tile.
  if (action.variant == 'destructive') {
    iconInk = design.destructiveInk
  }

  function pickTileLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.tile,
      pressed && styles.pressed,
      isDisabled && styles.disabled,
    ]
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onPress={onPress}
      style={pickTileLook}
    >
      <Icon color={iconInk} height={20} name={action.icon} width={20} />
      <Text numberOfLines={1} style={styles.tileLabel}>
        {action.label}
      </Text>
    </Pressable>
  )
}

function canHearKeys(host: object): host is KeyHost {
  return 'document' in host
}

const RISE_MILLISECONDS = 340
const SETTLE_MILLISECONDS = 220
const SETTLE_DISTANCE = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
      minWidth: 240,
    },
    window: {
      overflow: 'hidden',
    },
    gutter: {
      padding: 8,
    },
    bar: {
      gap: 10,
      padding: 10,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingStart: 6,
    },
    count: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
      fontVariant: ['tabular-nums'],
    },
    clear: {
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 14,
      backgroundColor: design.secondary,
    },
    actions: {
      flexDirection: 'row',
      gap: 6,
    },
    tile: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      gap: 5,
      paddingTop: 10,
      paddingBottom: 8,
      paddingStart: 2,
      paddingEnd: 2,
      borderRadius: Math.max(design.radiusExtraLarge - 8, 0),
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    pressed: {
      backgroundColor: design.secondaryPressed,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    tileLabel: {
      color: design.foreground,
      fontSize: 12,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
