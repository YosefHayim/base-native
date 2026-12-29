import {
  type ReactElement,
  type ReactNode,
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
  useAnimatedValue,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { ToastWindow } from '../feedback/toast-window'
import { useWindowBackButton } from '../hooks/use-back-button'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { useModalRoom } from './modal-room'
import { WindowBackdrop } from './window-backdrop'
import { focusWindow } from './window-focus'
import { WindowTop } from './window-top'

type DialogLayout = 'stacked' | 'horizontal'

interface DialogProps {
  open: boolean
  title: string
  description: string
  closeLabel: string
  onOpenChange: (nextIsOpen: boolean) => void
  showCloseButton?: boolean
  layout?: DialogLayout
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface CloseButtonProps {
  isShown: boolean
  label: string
  onPress: () => void
}

interface DialogWordsProps {
  title: string
  message: string
  closeLabel: string
  isCloseShown: boolean
  onClose: () => void
  onHeadingLayout: (event: LayoutChangeEvent) => void
  onFooterLayout: (event: LayoutChangeEvent) => void
  children: ReactNode
}

interface DialogFaceProps extends DialogWordsProps {
  layout: DialogLayout
}

function DialogWords(words: DialogWordsProps) {
  const looks = useLooks(describeLooks)

  return (
    <>
      <View style={looks.heading} onLayout={words.onHeadingLayout}>
        <Text accessibilityRole="header" style={looks.title}>
          {words.title}
        </Text>
        <CloseButton
          isShown={words.isCloseShown}
          label={words.closeLabel}
          onPress={words.onClose}
        />
      </View>
      <Text style={looks.message}>{words.message}</Text>
      <View style={looks.actions} onLayout={words.onFooterLayout}>
        {words.children}
      </View>
    </>
  )
}

function DialogFace({ layout, ...face }: DialogFaceProps): ReactElement {
  const looks = useLooks(describeLooks)
  const words = <DialogWords {...face} />

  switch (layout) {
    case 'horizontal':
      return (
        <>
          <View style={looks.plate} />
          <View style={looks.side}>{words}</View>
        </>
      )

    case 'stacked':
      return words
  }
}

function CloseButton({ isShown, label, onPress }: CloseButtonProps) {
  const looks = useLooks(describeLooks)
  const isCloseHidden = isShown == false

  if (isCloseHidden) {
    return null
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={looks.closeButton}
      onPress={onPress}
    >
      <Text style={looks.closeLabel}>{label}</Text>
    </Pressable>
  )
}

export function Dialog({
  open: isOpen,
  title,
  description,
  closeLabel,
  onOpenChange,
  showCloseButton = true,
  layout = 'stacked',
  children,
  style,
  entrance,
}: DialogProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const fadeScale = useFadeScale()

  const fade = useAnimatedValue(0)
  const [isMounted, setIsMounted] = useState(false)
  const [cardLine, setCardLine] = useState(NOT_MEASURED)
  const [headingLine, setHeadingLine] = useState(NOT_MEASURED)
  const [footerLine, setFooterLine] = useState(NOT_MEASURED)
  const isOpenRef = useRef(isOpen)
  const isReadyToMount = shouldMountNow(isOpen, isMounted)

  if (isReadyToMount) {
    setIsMounted(true)
  }

  useEffect(
    function fadeDialog() {
      isOpenRef.current = isOpen

      function finishClose({ finished }: { finished: boolean }) {
        const didFinish = finished

        if (didFinish == false) {
          return
        }

        const isStillOpen = isOpenRef.current

        if (isStillOpen) {
          return
        }

        setIsMounted(false)
      }

      const isOpening = isOpen

      if (isOpening) {
        Animated.timing(fade, {
          toValue: 1,
          duration: DIALOG_FADE_MILLISECONDS * fadeScale,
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
        duration: DIALOG_FADE_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      }).start(finishClose)
    },
    [isOpen, isMounted, fade, fadeScale],
  )

  function handleRequestClose() {
    onOpenChange(false)
  }

  const goBack = useWindowBackButton(isMounted, handleRequestClose)

  const cardScale = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [pickClosedScale(isMotionReduced), 1],
  })
  const cardArrangement = pickCardArrangement(layout, looks)
  const design = useDesign()
  const room = useModalRoom()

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
            looks.fill,
            {
              paddingTop: design.dialogGap + room.top,
              paddingBottom: design.dialogGap + room.bottom + room.keyboard,
            },
          ]}
        >
          <Animated.View style={[looks.scrim, { opacity: fade }]}>
            <WindowBackdrop
              style={looks.scrimPress}
              onPress={handleRequestClose}
            />
          </Animated.View>
          <ToastWindow card={cardPlaces}>
            <Animated.View
              ref={focusWindow}
              tabIndex={-1}
              style={[
                looks.card,
                cardArrangement,
                { opacity: fade, transform: [{ scale: cardScale }] },
                style,
              ]}
              onLayout={measureCard}
            >
              <DialogFace
                closeLabel={closeLabel}
                isCloseShown={showCloseButton}
                layout={layout}
                message={description}
                title={title}
                onClose={handleRequestClose}
                onFooterLayout={measureFooter}
                onHeadingLayout={measureHeading}
              >
                <WindowTop coversBars={room.coversBars}>{children}</WindowTop>
              </DialogFace>
            </Animated.View>
          </ToastWindow>
        </View>
      </Modal>
    </Entrance>
  )
}

function readLine(event: LayoutChangeEvent) {
  const { y, height } = event.nativeEvent.layout

  return { top: y, bottom: y + height }
}

const NOT_MEASURED = { top: 0, bottom: 0 }
const horizontalPlateWidth = 160
const sideFill = 1
const tightEdge = 0
const MESSAGE_LINE_HEIGHT = 21

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: design.dialogGap,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    scrimPress: {
      flex: 1,
    },
    card: {
      width: '100%',
      maxWidth: design.dialogMaxWidth,
      gap: design.dialogGap,
      padding: design.dialogPadding,
      borderRadius: design.radiusExtraLarge,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.card,
      boxShadow: design.dialogShadow,
      outlineWidth: 0,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    closeButton: {
      // The word, not its press padding, lines up with the card's right edge.
      marginEnd: -design.actionGap,
      paddingHorizontal: design.actionGap,
      paddingVertical: design.captionGap,
    },
    closeLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    message: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: MESSAGE_LINE_HEIGHT,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: design.actionGap,
    },
    cardHorizontal: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: tightEdge,
      padding: tightEdge,
      overflow: 'hidden',
    },
    plate: {
      width: horizontalPlateWidth,
      backgroundColor: design.secondary,
    },
    side: {
      flex: sideFill,
      gap: design.dialogGap,
      padding: design.dialogPadding,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function shouldMountNow(isOpen: boolean, isMounted: boolean) {
  const isClosed = isOpen == false

  if (isClosed) {
    return false
  }

  const isAlreadyMounted = isMounted

  if (isAlreadyMounted) {
    return false
  }

  return true
}

function pickClosedScale(isMotionReduced: boolean): number {
  if (isMotionReduced) {
    return 1
  }

  return dialogClosedScale
}

function pickCardArrangement(
  layout: DialogLayout,
  looks: Looks,
): ViewStyle | null {
  switch (layout) {
    case 'horizontal':
      return looks.cardHorizontal

    case 'stacked':
      return null
  }
}

const DIALOG_FADE_MILLISECONDS = 200
const dialogClosedScale = 0.95

prepareLooks(describeLooks)
