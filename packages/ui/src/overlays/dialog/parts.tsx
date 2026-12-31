// How a dialog works. How it looks is in dialog.tsx.
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { ToastWindow } from '../../feedback/toast/window'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useWindowBackButton } from '../../hooks/use-back-button'
import { useFadeScale, useReducedMotion } from '../../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { useModalRoom } from '../use-modal-room'
import { WindowBackdrop } from '../window-backdrop'
import { focusWindow } from '../window-focus'
import { WindowTop } from '../window-top'
import { giveWay, WindowWords } from '../window-words'

export interface DialogProps {
  open: boolean
  title: string
  description: string
  closeLabel: string
  onOpenChange: (nextIsOpen: boolean) => void
  showCloseButton?: boolean
  layout?: 'stacked' | 'horizontal'
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface DialogWindowProps {
  open: boolean
  title: string
  onOpenChange: (nextIsOpen: boolean) => void
  entrance?: EntrancePreset
  style?: StyleProp<ViewStyle>
  // The least room between the card and the edges of the screen.
  edgeGap: number
  fadeMilliseconds: number
  closedScale: number
  fillStyle: StyleProp<ViewStyle>
  scrimStyle: StyleProp<ViewStyle>
  cardStyle: StyleProp<ViewStyle>
  children: ReactNode
}

interface DialogPartProps {
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface DialogTitleProps {
  style: StyleProp<TextStyle>
  children: ReactNode
}

interface Line {
  top: number
  bottom: number
}

interface DialogShared {
  closeDialog: () => void
  coversBars: boolean
  measureHeading: (event: LayoutChangeEvent) => void
  measureFooter: (event: LayoutChangeEvent) => void
}

const SharedDialog = createContext<DialogShared | null>(null)

const NOT_MEASURED = { top: 0, bottom: 0 }

// The window over the page: the dim area, the card, and how they come and go.
export function DialogWindow({
  open: isOpen,
  title,
  onOpenChange,
  entrance,
  style,
  edgeGap,
  fadeMilliseconds,
  closedScale,
  fillStyle,
  scrimStyle,
  cardStyle,
  children,
}: DialogWindowProps) {
  const isMotionReduced = useReducedMotion()
  const fadeScale = useFadeScale()
  const room = useModalRoom()

  const fade = useAnimatedValue(0)
  const [isMounted, setIsMounted] = useState(false)
  const [cardLine, setCardLine] = useState<Line>(NOT_MEASURED)
  const [headingLine, setHeadingLine] = useState<Line>(NOT_MEASURED)
  const [footerLine, setFooterLine] = useState<Line>(NOT_MEASURED)
  const isOpenRef = useRef(isOpen)

  if (isOpen && isMounted == false) {
    setIsMounted(true)
  }

  useEffect(
    function fadeDialog() {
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
          duration: fadeMilliseconds * fadeScale,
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
        duration: fadeMilliseconds * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start(finishClose)
    },
    [isOpen, isMounted, fade, fadeScale, fadeMilliseconds],
  )

  function closeDialog() {
    onOpenChange(false)
  }

  const goBack = useWindowBackButton(isMounted, closeDialog)

  let startScale = closedScale

  if (isMotionReduced) {
    startScale = 1
  }

  const cardScale = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [startScale, 1],
  })

  // The heading and the footer are measured from the top of the card.
  const cardPlaces = {
    cardTop: cardLine.top,
    cardBottom: cardLine.bottom,
    headingBottom: cardLine.top + headingLine.bottom,
    footerTop: cardLine.top + footerLine.top,
  }

  function measureCard(event: LayoutChangeEvent) {
    setCardLine(readLine(event))
  }

  function measureHeading(event: LayoutChangeEvent) {
    setHeadingLine(readLine(event))
  }

  function measureFooter(event: LayoutChangeEvent) {
    setFooterLine(readLine(event))
  }

  const dialog = {
    closeDialog,
    coversBars: room.coversBars,
    measureHeading,
    measureFooter,
  }

  return (
    <Entrance preset={entrance}>
      <Modal
        accessibilityLabel={title}
        animationType="none"
        navigationBarTranslucent={room.coversBars}
        statusBarTranslucent={room.coversBars}
        transparent
        visible={isMounted}
        onRequestClose={goBack}
      >
        <View
          style={[
            fillStyle,
            {
              paddingTop: edgeGap + room.top,
              paddingBottom: edgeGap + room.bottom + room.keyboard,
            },
          ]}
        >
          <Animated.View style={[scrimStyle, { opacity: fade }]}>
            <WindowBackdrop style={styles.scrimPress} onPress={closeDialog} />
          </Animated.View>
          <ToastWindow card={cardPlaces} isOpen={isOpen}>
            <Animated.View
              ref={focusWindow}
              tabIndex={-1}
              style={[
                giveWay,
                cardStyle,
                { opacity: fade, transform: [{ scale: cardScale }] },
                style,
              ]}
              onLayout={measureCard}
            >
              <SharedDialog value={dialog}>{children}</SharedDialog>
            </Animated.View>
          </ToastWindow>
        </View>
      </Modal>
    </Entrance>
  )
}

export function DialogHeading({ style, children }: DialogPartProps) {
  const { measureHeading } = useDialog()

  return (
    <View style={[giveWay, style]} onLayout={measureHeading}>
      {children}
    </View>
  )
}

export function DialogTitle({ style, children }: DialogTitleProps) {
  return (
    <WindowWords style={styles.titleRoom} contentStyle={styles.titleInMiddle}>
      <Text accessibilityRole="header" style={style}>
        {children}
      </Text>
    </WindowWords>
  )
}

export function DialogCloseButton({ style, children }: DialogPartProps) {
  const { closeDialog } = useDialog()

  return (
    <Pressable accessibilityRole="button" style={style} onPress={closeDialog}>
      {children}
    </Pressable>
  )
}

export function DialogActions({ style, children }: DialogPartProps) {
  const { measureFooter, coversBars } = useDialog()

  return (
    <View style={style} onLayout={measureFooter}>
      <WindowTop coversBars={coversBars}>{children}</WindowTop>
    </View>
  )
}

function useDialog() {
  const dialog = useContext(SharedDialog)

  if (dialog == null) {
    throw new Error('Dialog parts must sit inside Dialog')
  }

  return dialog
}

function readLine(event: LayoutChangeEvent): Line {
  const { y, height } = event.nativeEvent.layout

  return { top: y, bottom: y + height }
}

const styles = StyleSheet.create({
  scrimPress: {
    flex: 1,
  },
  // As high as the close button beside it, and never higher than the heading.
  titleRoom: {
    alignSelf: 'stretch',
  },
  titleInMiddle: {
    flexGrow: 1,
    justifyContent: 'center',
  },
})
