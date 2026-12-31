// How a split button works. How it looks is in split-button.tsx.
import { createContext, type ReactNode, useContext, useRef } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import type { SomeWords } from '../../design/language'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { type SplitButtonAction, SplitButtonMenu } from './menu'
import { englishSplitButtonWords, type SplitButtonWords } from './words'

export interface SplitButtonSettings {
  label: string
  onPress: () => void
  actions: readonly SplitButtonAction[]
  words?: SomeWords<SplitButtonWords>
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SplitButtonBoxProps extends SplitButtonSettings {
  // Both halves are this high.
  height: number
  outsideStyle: StyleProp<ViewStyle>
  bodyStyle: StyleProp<ViewStyle>
  rowStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface SplitState {
  onPress: () => void
  disabled: boolean
  height: number
  isOpen: boolean
  moreOptions: string
  arrowRef: { current: ViewInstance | null }
  openMenu: () => void
  // -1 is pressed at its start, 1 at its end, 0 stands straight.
  leanTo: (side: number) => void
}

const SharedSplit = createContext<SplitState | null>(null)

function useSplit(): SplitState {
  const split = useContext(SharedSplit)

  if (split == null) {
    throw new Error('A half of a split button stands inside a SplitButtonBox.')
  }

  return split
}

export function SplitButtonBox({
  onPress,
  actions,
  words: passedWords,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  entrance,
  height,
  outsideStyle,
  bodyStyle,
  rowStyle,
  children,
}: SplitButtonBoxProps) {
  const words = useWords('splitButton', englishSplitButtonWords, passedWords)
  const isMotionReduced = useReducedMotion()
  const buttonRef = useRef<ViewInstance>(null)
  const arrowRef = useRef<ViewInstance>(null)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const lean = useAnimatedValue(0)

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

  function openMenu() {
    changeOpen(true)
  }

  function closeMenu() {
    changeOpen(false)
  }

  return (
    <Entrance preset={entrance} style={outsideStyle}>
      <Animated.View style={[bodyStyle, describeLean(lean)]}>
        <View collapsable={false} ref={buttonRef} style={rowStyle}>
          <SharedSplit
            value={{
              onPress,
              disabled,
              height,
              isOpen,
              moreOptions: words.moreOptions,
              arrowRef,
              openMenu,
              leanTo,
            }}
          >
            {children}
          </SharedSplit>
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

interface HalfProps {
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

// The half that does the main thing.
export function MainHalf({ style, pressedStyle, children }: HalfProps) {
  const { onPress, disabled, height, leanTo } = useSplit()

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={readTouchSlop(height)}
      onPress={onPress}
      onPressIn={function leanToStart() {
        leanTo(-1)
      }}
      onPressOut={function standStraight() {
        leanTo(0)
      }}
      style={function paintHalf({ pressed }: PressableStateCallbackType) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}

// The half that opens the other choices.
export function MenuHalf({ style, pressedStyle, children }: HalfProps) {
  const { disabled, height, isOpen, moreOptions, arrowRef, openMenu, leanTo } =
    useSplit()

  return (
    <Pressable
      accessibilityLabel={moreOptions}
      accessibilityRole="button"
      aria-disabled={disabled}
      aria-expanded={isOpen}
      aria-haspopup="menu"
      disabled={disabled}
      hitSlop={readTouchSlop(height)}
      onPress={openMenu}
      onPressIn={function leanToEnd() {
        leanTo(1)
      }}
      onPressOut={function standStraight() {
        leanTo(0)
      }}
      ref={arrowRef}
      style={function paintHalf({ pressed }: PressableStateCallbackType) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}

// Turns what it holds while the choices are open.
export function OpenTurn({
  openStyle,
  children,
}: {
  openStyle: ViewStyle
  children: ReactNode
}) {
  const { isOpen } = useSplit()

  return <View style={isOpen && openStyle}>{children}</View>
}

function readTouchSlop(height: number) {
  const touchMargin = Math.max((TOUCH_SIDE - height) / 2, 0)

  return { top: touchMargin, bottom: touchMargin }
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
