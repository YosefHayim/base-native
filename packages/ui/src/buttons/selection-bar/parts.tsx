import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import type { IconName } from '../../icons/icon/icon'
import { AnimatedText } from '../../words-and-labels/text/text'
import { listShownActions } from './actions'
import { englishWords, type SelectionBarWords } from './words'

// React Native's View types omit inert. React Native Web gives it to the element,
// where it keeps the keyboard and the screen reader out.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

export interface SelectionBarAction {
  id: string
  label: string
  icon: IconName
  variant?: 'default' | 'destructive'
  disabled?: boolean
  onPress?: () => void
}

export interface SelectionBarProps {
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

function useSelectionBarState({
  count,
  actions,
  onClear,
  words: passedWords,
}: SelectionBarProps) {
  const words = useWords('selectionBar', englishWords, passedWords)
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

  return {
    words,
    actions,
    onClear,
    isOpen,
    isMounted,
    spokenCount,
    shownCount: shown.count,
    countMotion,
    pickHeight,
    rememberHeight,
    pressAction,
  }
}

const Selection = createContext<ReturnType<typeof useSelectionBarState> | null>(
  null,
)

function useSelection() {
  const selection = useContext(Selection)

  if (selection == null) {
    throw new Error('This part belongs inside a SelectionBarBox.')
  }

  return selection
}

interface SelectionBarBoxProps extends SelectionBarProps {
  children: ReactNode
  outsideStyle: StyleProp<ViewStyle>
  windowStyle: StyleProp<ViewStyle>
  gutterStyle: StyleProp<ViewStyle>
}

export function SelectionBarBox({
  children,
  outsideStyle,
  windowStyle,
  gutterStyle,
  style,
  ...settings
}: SelectionBarBoxProps) {
  const selection = useSelectionBarState(settings)

  return (
    <View style={[outsideStyle, style]}>
      <Announcement words={selection.spokenCount} />

      {selection.isMounted && (
        <Animated.View
          aria-hidden={selection.isOpen == false}
          inert={selection.isOpen == false}
          style={[windowStyle, { height: selection.pickHeight() }]}
        >
          <View onLayout={selection.rememberHeight} style={gutterStyle}>
            <Selection.Provider value={selection}>
              {children}
            </Selection.Provider>
          </View>
        </Animated.View>
      )}
    </View>
  )
}

export function SelectionBarCount({ style }: { style: StyleProp<TextStyle> }) {
  const selection = useSelection()

  return (
    <AnimatedText numberOfLines={1} style={[style, selection.countMotion]}>
      {selection.words.selected(selection.shownCount)}
    </AnimatedText>
  )
}

interface SelectionBarClearProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

export function SelectionBarClear({
  children,
  style,
  pressedStyle,
}: SelectionBarClearProps) {
  const selection = useSelection()

  return (
    <Pressable
      accessibilityLabel={selection.words.clearSelection}
      accessibilityRole="button"
      hitSlop={8}
      onPress={selection.onClear}
      style={function pickClearLook({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}

interface SelectionBarActionsProps {
  children: (action: SelectionBarAction) => ReactNode
  style: StyleProp<ViewStyle>
  tileStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
}

export function SelectionBarActions({
  children,
  style,
  tileStyle,
  pressedStyle,
  disabledStyle,
}: SelectionBarActionsProps) {
  const selection = useSelection()
  const shownActions = listShownActions(selection.actions)

  if (shownActions.length == 0) {
    return null
  }

  return (
    <View style={style}>
      {shownActions.map(function toTile(action) {
        const isDisabled = action.disabled == true

        return (
          <Pressable
            accessibilityRole="button"
            aria-disabled={isDisabled}
            disabled={isDisabled}
            key={action.id}
            onPress={function pressThisAction() {
              selection.pressAction(action)
            }}
            style={function pickTileLook({ pressed }) {
              return [
                tileStyle,
                pressed && pressedStyle,
                isDisabled && disabledStyle,
              ]
            }}
          >
            {children(action)}
          </Pressable>
        )
      })}
    </View>
  )
}

function canHearKeys(host: object): host is KeyHost {
  return 'document' in host
}

const RISE_MILLISECONDS = 340
const SETTLE_MILLISECONDS = 220
const SETTLE_DISTANCE = 8
