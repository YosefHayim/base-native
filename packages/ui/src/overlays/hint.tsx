import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  type LayoutChangeEvent,
  Modal,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { focusWindow } from './window-focus'

export type HintPressPlace = 'page' | 'control' | 'callout'

type PageTapName = 'pointerdown'

interface HintProps {
  children: ReactNode
  message: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (nextOpen: boolean) => void
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface HintCalloutProps {
  controlWidth: number | null
  entrance: EntrancePreset | undefined
  isHidden: boolean
  message: string
  onCalloutTap: () => void
}

interface HintPageCatcherProps {
  isOpen: boolean
  message: string
  onPageTap: () => void
}

interface PageTarget {
  addEventListener: (name: PageTapName, listener: () => void) => void
  removeEventListener: (name: PageTapName, listener: () => void) => void
}

export function isHintClosedByTap(place: HintPressPlace): boolean {
  switch (place) {
    case 'page':
      return true

    case 'control':
      return false

    case 'callout':
      return false
  }
}

export function Hint({
  children,
  message,
  open,
  defaultOpen = false,
  onOpenChange,
  style,
  entrance,
}: HintProps) {
  const styles = useStyles(createStyles)
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [controlWidth, setControlWidth] = useState<number | null>(null)
  const changeOpenRef = useRef(changeOpen)
  const tapPlaceRef = useRef<HintPressPlace>('page')

  useEffect(function rememberChangeOpen() {
    changeOpenRef.current = changeOpen
  })

  useEffect(
    function listenForPageTap() {
      if (isOpen == false) {
        return
      }

      const pageTarget = findPageTarget()

      if (pageTarget == null) {
        return
      }

      // The control marks its tap before the page hears it.
      function closeWhenPageTapped() {
        const place = tapPlaceRef.current

        tapPlaceRef.current = 'page'

        if (isHintClosedByTap(place) == false) {
          return
        }

        changeOpenRef.current(false)
      }

      pageTarget.addEventListener('pointerdown', closeWhenPageTapped)

      return function stopListening() {
        pageTarget.removeEventListener('pointerdown', closeWhenPageTapped)
      }
    },
    [isOpen],
  )

  function handleControlTap() {
    tapPlaceRef.current = 'control'
  }

  function handleCalloutTap() {
    tapPlaceRef.current = 'callout'
  }

  function handlePageTap() {
    if (isHintClosedByTap('page') == false) {
      return
    }

    changeOpen(false)
  }

  function handleControlLayout(layoutEvent: LayoutChangeEvent) {
    setControlWidth(layoutEvent.nativeEvent.layout.width)
  }

  return (
    <View style={[styles.anchor, style]}>
      <HintCallout
        controlWidth={controlWidth}
        entrance={entrance}
        isHidden={isOpen == false}
        message={message}
        onCalloutTap={handleCalloutTap}
      />

      <View
        onLayout={handleControlLayout}
        onPointerDownCapture={handleControlTap}
      >
        {children}
      </View>

      <HintPageCatcher
        isOpen={isOpen}
        message={message}
        onPageTap={handlePageTap}
      />
    </View>
  )
}

function HintCallout({
  controlWidth,
  entrance,
  isHidden,
  message,
  onCalloutTap,
}: HintCalloutProps) {
  const styles = useStyles(createStyles)

  if (isHidden) {
    return null
  }

  return (
    <Entrance preset={entrance}>
      <View
        onPointerDownCapture={onCalloutTap}
        style={[styles.callout, readCalloutWidth(controlWidth)]}
      >
        <Text style={styles.messageWords}>{message}</Text>
        <View style={[styles.tail, readTailPlace(controlWidth)]} />
      </View>
    </Entrance>
  )
}

// The callout is never narrower than its control, so the tail can reach the middle.
function readCalloutWidth(controlWidth: number | null) {
  if (controlWidth == null) {
    return null
  }

  return { minWidth: controlWidth }
}

function readTailPlace(controlWidth: number | null) {
  if (controlWidth == null) {
    return null
  }

  return { left: controlWidth / 2 }
}

function subscribeToNothing() {
  return function stopListening() {}
}

function readOnScreen() {
  return true
}

function readInBuiltPage() {
  return false
}

function HintPageCatcher({ isOpen, message, onPageTap }: HintPageCatcherProps) {
  const styles = useStyles(createStyles)
  // A web page built ahead of time cannot hold a modal, so there it waits for the screen.
  const isOnScreen = useSyncExternalStore(
    subscribeToNothing,
    readOnScreen,
    readInBuiltPage,
  )

  if (isOpen == false || isOnScreen == false) {
    return null
  }

  return (
    <Modal
      accessibilityLabel={message}
      animationType="none"
      onRequestClose={onPageTap}
      transparent
      visible
    >
      <View ref={focusWindow} style={styles.pageCatcher} tabIndex={-1}>
        {/* On a phone the window hides the callout from a screen reader, so its
            words are read here and a double tap closes it. A keyboard has
            Escape. */}
        <Pressable
          accessibilityLabel={message}
          accessibilityRole="button"
          onPress={onPageTap}
          style={styles.pageCatcher}
          tabIndex={-1}
        />
      </View>
    </Modal>
  )
}

const TAIL_SIDE = 8
const tailOutset = TAIL_SIDE / 2
const tailTurn = '45deg'
const HINT_CALLOUT_MAX_WIDTH = 240
const MESSAGE_LINE_HEIGHT = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    anchor: {
      alignItems: 'flex-start',
      alignSelf: 'flex-start',
    },
    callout: {
      alignSelf: 'flex-start',
      backgroundColor: design.foreground,
      borderRadius: design.radiusMedium,
      marginBottom: design.buttonPaddingSmall,
      maxWidth: HINT_CALLOUT_MAX_WIDTH,
      paddingHorizontal: design.buttonPaddingSmall,
      paddingVertical: design.actionGap,
    },
    messageWords: {
      color: design.background,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: MESSAGE_LINE_HEIGHT,
    },
    tail: {
      backgroundColor: design.foreground,
      bottom: -tailOutset,
      height: TAIL_SIDE,
      left: '50%',
      marginLeft: -tailOutset,
      position: 'absolute',
      transform: [{ rotate: tailTurn }],
      width: TAIL_SIDE,
    },
    pageCatcher: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.transparent,
      flex: 1,
      outlineWidth: 0,
    },
  })

  return styles
}

function pickMember(host: object, memberName: string): unknown {
  const member: unknown = Reflect.get(host, memberName)

  return member
}

function isObjectHost(host: unknown): host is object {
  if (host == null) {
    return false
  }

  if (typeof host != 'object') {
    return false
  }

  return true
}

function isPageTarget(host: object): host is PageTarget {
  const addListener = pickMember(host, 'addEventListener')
  const removeListener = pickMember(host, 'removeEventListener')

  if (typeof addListener != 'function') {
    return false
  }

  if (typeof removeListener != 'function') {
    return false
  }

  return true
}

function findPageTarget(): PageTarget | null {
  const host: object = globalThis
  const documentHost = pickMember(host, 'document')

  if (isObjectHost(documentHost) == false) {
    return null
  }

  if (isPageTarget(documentHost) == false) {
    return null
  }

  return documentHost
}

prepareStyles(createStyles)
