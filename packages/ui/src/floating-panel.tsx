import {
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useState,
} from 'react'
import {
  Dimensions,
  I18nManager,
  Keyboard,
  type KeyboardEvent,
  type LayoutChangeEvent,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewInstance,
} from 'react-native'

import { Entrance } from './entrance'
import {
  type AnchorFrame,
  placePanel,
  spanPanel,
  WINDOW_MARGIN,
} from './floating-panel-rules'
import { sharedDirection } from './shared-direction'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface FloatingPanelProps {
  // The field the panel belongs to.
  anchorRef: RefObject<ViewInstance | null>
  onClose: () => void
  children: ReactNode
  canShrink?: boolean
  leastWidth?: number
  mostWidth?: number
}

// Floats over what follows its field, so that nothing on the page moves.
export function FloatingPanel({
  anchorRef,
  onClose,
  children,
  canShrink = false,
  leastWidth = 0,
  mostWidth = Number.POSITIVE_INFINITY,
}: FloatingPanelProps) {
  const looks = useLooks(describeLooks)
  const appWindow = useWindowDimensions()
  const keyboardTop = useKeyboardTop()
  const isRightToLeft = useIsRightToLeft()
  const anchor = useAnchorFrame(anchorRef)
  const [panelHeight, setPanelHeight] = useState(0)

  // A search makes the list shorter. The tallest height keeps it on its side.
  function rememberHeight(event: LayoutChangeEvent) {
    const { height } = event.nativeEvent.layout

    setPanelHeight(Math.max(panelHeight, height))
  }

  const place = placePanel({
    anchor,
    panelHeight,
    windowHeight: Math.min(appWindow.height, keyboardTop),
    canShrink,
  })

  // A panel above its field hangs on the window's end, not on the keyboard's.
  if (place.bottom != null && keyboardTop < appWindow.height) {
    place.bottom += appWindow.height - keyboardTop
  }

  const span = spanPanel({
    anchor,
    windowWidth: appWindow.width,
    leastWidth,
    mostWidth,
    isRightToLeft,
  })

  return (
    <Modal animationType="none" onRequestClose={onClose} transparent visible>
      <View style={looks.window}>
        <Pressable
          accessible={false}
          focusable={false}
          onPress={onClose}
          style={looks.outside}
        />

        <Entrance preset="fade" style={[looks.panel, place, span]}>
          <View
            accessibilityViewIsModal={true}
            onLayout={rememberHeight}
            style={looks.content}
          >
            {children}
          </View>
        </Entrance>
      </View>
    </Modal>
  )
}

const UNMEASURED = { x: WINDOW_MARGIN, y: 0, width: 0, height: 0 }

function useAnchorFrame(anchorRef: RefObject<ViewInstance | null>) {
  const [anchor, setAnchor] = useState<AnchorFrame>(UNMEASURED)

  useEffect(
    function followTheField() {
      function measure() {
        anchorRef.current?.measureInWindow(
          function keepFrame(x, y, width, height) {
            setAnchor({ x, y, width, height })
          },
        )
      }

      measure()

      const turning = Dimensions.addEventListener('change', measure)
      const page: unknown = globalThis

      if (Platform.OS != 'web' || isPage(page) == false) {
        return function stopFollowing() {
          turning.remove()
        }
      }

      // A browser still scrolls the page under the panel.
      page.addEventListener('scroll', measure, true)

      return function stopFollowing() {
        turning.remove()
        page.removeEventListener('scroll', measure, true)
      }
    },
    [anchorRef],
  )

  return anchor
}

// The little of a browser window that a phone's type list leaves out.
interface Page {
  addEventListener: (
    name: 'scroll',
    listener: () => void,
    isEveryScroller: boolean,
  ) => void
  removeEventListener: (
    name: 'scroll',
    listener: () => void,
    isEveryScroller: boolean,
  ) => void
}

function isPage(place: unknown): place is Page {
  return (
    typeof place == 'object' && place != null && 'addEventListener' in place
  )
}

function useKeyboardTop() {
  const [keyboardTop, setKeyboardTop] = useState(Number.POSITIVE_INFINITY)

  useEffect(function followTheKeyboard() {
    function rememberTop(event: KeyboardEvent) {
      setKeyboardTop(event.endCoordinates.screenY)
    }

    function forgetTop() {
      setKeyboardTop(Number.POSITIVE_INFINITY)
    }

    const showing = Keyboard.addListener('keyboardDidShow', rememberTop)
    const hiding = Keyboard.addListener('keyboardDidHide', forgetTop)

    return function stopFollowing() {
      showing.remove()
      hiding.remove()
    }
  }, [])

  return keyboardTop
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useContext(sharedDirection)

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    window: {
      ...StyleSheet.absoluteFill,
    },
    outside: {
      ...StyleSheet.absoluteFill,
      cursor: 'auto',
    },
    panel: {
      position: 'absolute',
      borderRadius: theme.radiusLarge,
      boxShadow: theme.panelShadow,
    },
    content: {
      flexShrink: 1,
    },
  })

  return looks
}

prepareLooks(describeLooks)
