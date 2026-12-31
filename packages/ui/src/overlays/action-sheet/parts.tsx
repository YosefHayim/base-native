// How an action sheet works. How it looks is in action-sheet.tsx.
import {
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Modal,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useWindowBackButton } from '../../hooks/use-back-button'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useFadeScale, useReducedMotion } from '../../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { useModalRoom } from '../use-modal-room'
import { WindowBackdrop } from '../window-backdrop'
import { focusWindow } from '../window-focus'
import { WindowTop } from '../window-top'
import { giveWay } from '../window-words'
import { type ActionSheetOpen, SharedActionSheetOpen } from './open'

export type ActionSheetPress = 'cancel' | 'enabled' | 'disabled'

export type ActionSheetVariant = 'default' | 'destructive'

export interface ActionSheetPressDecision {
  closesPanel: boolean
  runsChoice: boolean
}

export interface ActionSheetProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface ActionSheetTriggerProps {
  children: ReactNode
  label?: string
  style?: StyleProp<ViewStyle>
}

interface ActionSheetWindowProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  maskStyle: StyleProp<ViewStyle>
  panelStyle: StyleProp<ViewStyle>
  // The look the app gives the panel, which wins over the others.
  ownStyle: StyleProp<ViewStyle>
  // How long it takes to come and go, and how far the panel slides.
  motionMilliseconds: number
  travel: number
}

interface ActionSheetRowProps {
  children: ReactNode
  disabled: boolean
  onPress: (() => void) | undefined
  style: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  // The look the app gives, which wins over the others.
  ownStyle: StyleProp<ViewStyle>
}

interface ActionSheetCancelRowProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  ownStyle: StyleProp<ViewStyle>
}

export function pickActionSheetPress(
  press: ActionSheetPress,
): ActionSheetPressDecision {
  switch (press) {
    case 'cancel':
      return {
        closesPanel: true,
        runsChoice: false,
      }

    case 'enabled':
      return {
        closesPanel: true,
        runsChoice: true,
      }

    case 'disabled':
      return {
        closesPanel: false,
        runsChoice: false,
      }
  }
}

export function ActionSheet({
  open,
  defaultOpen = false,
  onOpenChange,
  children,
  style,
  entrance,
}: ActionSheetProps) {
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [sheetTitle, setSheetTitle] = useState<string | null>(null)
  const triggerId = useId()

  const openFlags: ActionSheetOpen = {
    isOpen,
    changeOpen,
    sheetTitle,
    nameSheet: setSheetTitle,
    triggerId,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <SharedActionSheetOpen value={openFlags}>
        {children}
      </SharedActionSheetOpen>
    </Entrance>
  )
}

export function ActionSheetTrigger({
  children,
  label,
  style,
}: ActionSheetTriggerProps) {
  const openFlags = useActionSheetOpen()

  function openSheet() {
    openFlags.changeOpen(true)
  }

  if (style == null) {
    return (
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        nativeID={openFlags.triggerId}
        onPress={openSheet}
      >
        {children}
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      nativeID={openFlags.triggerId}
      onPress={openSheet}
      style={style}
    >
      {children}
    </Pressable>
  )
}

// The sheet inside its own frame on the page, without a window.
export function ActionSheetDock({
  children,
  style,
  maskStyle,
  panelStyle,
  ownStyle,
  motionMilliseconds,
  travel,
}: ActionSheetWindowProps) {
  const openFlags = useActionSheetOpen()
  const { fade, isMounted, panelTravel } = useSlidingPanel(openFlags.isOpen, {
    motionMilliseconds,
    travel,
  })

  function closeSheet() {
    openFlags.changeOpen(false)
  }

  if (isMounted == false) {
    return null
  }

  return (
    <Animated.View
      inert={openFlags.isOpen == false}
      style={[style, ownStyle, { opacity: fade }]}
    >
      <WindowBackdrop onPress={closeSheet} style={maskStyle} />
      <View pointerEvents="box-none" style={styles.room}>
        <Animated.View
          pointerEvents="box-none"
          style={[
            giveWay,
            panelStyle,
            { transform: [{ translateY: panelTravel }] },
          ]}
        >
          {children}
        </Animated.View>
      </View>
    </Animated.View>
  )
}

// The sheet in a window over the whole screen.
export function ActionSheetOverlay({
  children,
  style,
  maskStyle,
  panelStyle,
  ownStyle,
  motionMilliseconds,
  travel,
}: ActionSheetWindowProps) {
  const openFlags = useActionSheetOpen()
  const { fade, isMounted, panelTravel } = useSlidingPanel(openFlags.isOpen, {
    motionMilliseconds,
    travel,
  })

  function closeSheet() {
    openFlags.changeOpen(false)
  }

  const goBack = useWindowBackButton(isMounted, closeSheet)
  const room = useModalRoom()
  let namedBy: string | undefined

  // Without a title the sheet is called like the button that opened it.
  if (openFlags.sheetTitle == null) {
    namedBy = openFlags.triggerId
  }

  return (
    <Modal
      accessibilityLabel={openFlags.sheetTitle ?? undefined}
      animationType="none"
      aria-labelledby={namedBy}
      navigationBarTranslucent={room.coversBars}
      statusBarTranslucent={room.coversBars}
      transparent
      visible={isMounted}
      onRequestClose={goBack}
    >
      <Animated.View style={[style, { opacity: fade }]}>
        <WindowBackdrop onPress={closeSheet} style={maskStyle} />
        <View
          pointerEvents="box-none"
          style={[
            styles.room,
            { top: room.top, bottom: room.bottom + room.keyboard },
          ]}
        >
          <Animated.View
            accessibilityViewIsModal
            onAccessibilityEscape={closeSheet}
            pointerEvents="box-none"
            ref={focusWindow}
            tabIndex={-1}
            style={[
              giveWay,
              panelStyle,
              { transform: [{ translateY: panelTravel }] },
              ownStyle,
            ]}
          >
            <WindowTop coversBars={room.coversBars}>{children}</WindowTop>
          </Animated.View>
        </View>
      </Animated.View>
    </Modal>
  )
}

// The title of a group, which also names the sheet for a screen reader.
export function ActionSheetHeadingTitle({
  title,
  style,
}: {
  title: string | null
  style: StyleProp<TextStyle>
}) {
  const { nameSheet } = useActionSheetOpen()

  useEffect(
    function nameSheetAfterTitle() {
      if (title == null) {
        return
      }

      nameSheet(title)

      return function forgetName() {
        nameSheet(null)
      }
    },
    [title, nameSheet],
  )

  if (title == null) {
    return null
  }

  return (
    <Text accessibilityRole="header" style={style}>
      {title}
    </Text>
  )
}

export function ActionSheetRow({
  children,
  disabled: isDisabled,
  onPress,
  style,
  disabledStyle,
  pressedStyle,
  ownStyle,
}: ActionSheetRowProps) {
  const openFlags = useActionSheetOpen()

  function handlePress() {
    let press: ActionSheetPress = 'enabled'

    if (isDisabled) {
      press = 'disabled'
    }

    const decision = pickActionSheetPress(press)

    if (decision.runsChoice && onPress != null) {
      onPress()
    }

    if (decision.closesPanel) {
      openFlags.changeOpen(false)
    }
  }

  function pickFace({ pressed }: PressableStateCallbackType) {
    if (isDisabled) {
      return [style, disabledStyle, ownStyle]
    }

    if (pressed) {
      return [style, pressedStyle, ownStyle]
    }

    return [style, ownStyle]
  }

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={isDisabled}
      disabled={isDisabled}
      onPress={handlePress}
      style={pickFace}
    >
      {children}
    </Pressable>
  )
}

export function ActionSheetCancelRow({
  children,
  style,
  pressedStyle,
  ownStyle,
}: ActionSheetCancelRowProps) {
  const openFlags = useActionSheetOpen()

  function handlePress() {
    const decision = pickActionSheetPress('cancel')

    if (decision.closesPanel == false) {
      return
    }

    openFlags.changeOpen(false)
  }

  function pickFace({ pressed }: PressableStateCallbackType) {
    if (pressed) {
      return [style, pressedStyle, ownStyle]
    }

    return [style, ownStyle]
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={handlePress}
      style={pickFace}
    >
      {children}
    </Pressable>
  )
}

interface Sliding {
  motionMilliseconds: number
  travel: number
}

// Comes up from below and goes back there. It stays drawn until it is gone.
function useSlidingPanel(
  isOpen: boolean,
  { motionMilliseconds, travel }: Sliding,
) {
  const isMotionReduced = useReducedMotion()
  const fadeScale = useFadeScale()

  const fade = useAnimatedValue(0)
  const [isMounted, setIsMounted] = useState(false)
  const isOpenRef = useRef(isOpen)

  if (isOpen && isMounted == false) {
    setIsMounted(true)
  }

  useEffect(
    function slideActionSheet() {
      isOpenRef.current = isOpen

      function finishClose({ finished }: { finished: boolean }) {
        if (finished == false) {
          return
        }

        if (isOpenRef.current) {
          return
        }

        setIsMounted(false)
      }

      if (isOpen) {
        Animated.timing(fade, {
          toValue: 1,
          duration: motionMilliseconds * fadeScale,
          useNativeDriver: canUseNativeDriver(),
        }).start()
        return
      }

      const hasNeverOpened = isMounted == false

      if (hasNeverOpened) {
        return
      }

      Animated.timing(fade, {
        toValue: 0,
        duration: motionMilliseconds * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start(finishClose)
    },
    [isOpen, isMounted, fade, fadeScale, motionMilliseconds],
  )

  let startTravel = travel

  if (isMotionReduced) {
    startTravel = 0
  }

  const panelTravel = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [startTravel, 0],
  })

  return { fade, isMounted, panelTravel }
}

function useActionSheetOpen(): ActionSheetOpen {
  const openFlags = useContext(SharedActionSheetOpen)

  if (openFlags == null) {
    throw new Error('Action sheet parts must sit inside ActionSheet')
  }

  return openFlags
}

const styles = StyleSheet.create({
  // The panel stands at the bottom of it, and is never taller.
  room: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
  },
})
