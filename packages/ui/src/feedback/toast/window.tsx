import {
  createContext,
  Fragment,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { useKeyboardTop } from '../../hooks/use-keyboard-top'
import { useModalRoom } from '../../overlays/use-modal-room'
import {
  openToastWindows,
  type ToastWindowHost,
  type WindowToaster,
} from '../open-toast-windows'
import type { DialogPlaces } from './places'

type CardPlaces = Pick<
  DialogPlaces,
  'cardTop' | 'cardBottom' | 'headingBottom' | 'footerTop'
>

interface ToastWindowProps {
  // While it closes, the toasts are already back on the page.
  isOpen: boolean
  card: CardPlaces
  children: ReactNode
}

interface MovedToasterProps {
  toastWindow: ToastWindowHost
  toasterId: string | undefined
  isVisiting: boolean
  children: ReactNode
}

// The part of a sheet that its toasts stand in.
interface ToastFloorPlace {
  // How much at the bottom belongs to its footer and the phone.
  height: number
  // A sheet from the bottom ends below the status bar.
  isUnderStatusBar: boolean
  // Its title and close button stand at the top, and only the bottom makes room.
  keepsToastsAtBottom: boolean
  // How far up from the bottom of the sheet the toasts at the bottom reach.
  tellToastsReach: (reach: number) => void
}

interface ToastFloorProps {
  isOpen: boolean
  height: number
  isUnderStatusBar: boolean
  bottomPadding: number
  // A footer makes the room itself, above its buttons.
  hasFooter: boolean
  children: ReactNode
}

function ignoreToastsReach() {}

export const PAGE_FLOOR: ToastFloorPlace = {
  height: 0,
  isUnderStatusBar: true,
  keepsToastsAtBottom: false,
  tellToastsReach: ignoreToastsReach,
}

const SharedToastWindowContext = createContext<ToastWindowHost | null>(null)
const SharedDialogPlaces = createContext<DialogPlaces | null>(null)
export const SharedToastFloor = createContext(PAGE_FLOOR)
const SharedToastRoom = createContext(0)

export function useToastFloor(): ToastFloorPlace {
  return useContext(SharedToastFloor)
}

// How much room the sheet keeps free so that a toast covers none of it.
export function useToastRoom(): number {
  return useContext(SharedToastRoom)
}

// The dialog that toasts must stay clear of, or null on a page.
export function useDialogPlaces(): DialogPlaces | null {
  return useContext(SharedDialogPlaces)
}

function readNoWindow() {
  return null
}

// A window that opened over a toaster shows its toasts. Otherwise the toaster
// stays where it was written: a window of the app's own, which is unknown here,
// may lie over an older dialog.
export function useToastWindow() {
  const ownWindow = useContext(SharedToastWindowContext)
  const [openingsAtStart] = useState(openToastWindows.countOpenings)
  const topWindow = useSyncExternalStore(
    openToastWindows.subscribe,
    openToastWindows.readTopWindow,
    readNoWindow,
  )
  let toastWindow = ownWindow

  if (
    topWindow != null &&
    openToastWindows.isOpenedAfter(topWindow, openingsAtStart)
  ) {
    toastWindow = topWindow
  }

  return { toastWindow, isVisiting: toastWindow != ownWindow }
}

// For a card whose heading and buttons have no known place.
export function readCardPlaces(event: LayoutChangeEvent): CardPlaces {
  const { y, height } = event.nativeEvent.layout
  const cardBottom = y + height

  return {
    cardTop: y,
    cardBottom,
    headingBottom: y,
    footerTop: cardBottom,
  }
}

export const UNKNOWN_CARD: CardPlaces = {
  cardTop: 0,
  cardBottom: 0,
  headingBottom: 0,
  footerTop: 0,
}

function useWindowToasters(isOpen: boolean) {
  const [toasters, setToasters] = useState<readonly WindowToaster[]>([])

  const toastWindow = useMemo(function createToastWindow() {
    function removeToaster(key: string) {
      setToasters(function keepOthers(shownToasters) {
        return shownToasters.filter(function isOther(shown) {
          return shown.key != key
        })
      })
    }

    function showToaster(nextToaster: WindowToaster) {
      setToasters(function replaceToaster(shownToasters) {
        const isShown = shownToasters.some(function isSame(shown) {
          return shown.key == nextToaster.key
        })

        if (isShown == false) {
          return [...shownToasters, nextToaster]
        }

        return shownToasters.map(function changeSame(shown) {
          if (shown.key == nextToaster.key) {
            return nextToaster
          }

          return shown
        })
      })
    }

    return { showToaster, removeToaster }
  }, [])

  useLayoutEffect(
    function coverThePage() {
      if (isOpen == false) {
        return
      }

      return openToastWindows.addWindow(toastWindow)
    },
    [isOpen, toastWindow],
  )

  // A toaster that was written in this window goes before one of the page.
  const shownToasters = toasters.filter(function isShownHere(shown) {
    const hasOwnToaster = toasters.some(function isOwnToaster(other) {
      return other.isVisiting == false && other.toasterId == shown.toasterId
    })

    return shown.isVisiting == false || hasOwnToaster == false
  })

  return { toastWindow, shownToasters }
}

// Draws the card of a dialog, and beside it a layer as large as the window for
// its toasts.
export function ToastWindow({ isOpen, card, children }: ToastWindowProps) {
  const keyboardTop = useKeyboardTop()
  const room = useModalRoom()
  const [windowHeight, setWindowHeight] = useState(0)
  const { toastWindow, shownToasters } = useWindowToasters(isOpen)

  function measureWindow(event: LayoutChangeEvent) {
    setWindowHeight(event.nativeEvent.layout.height)
  }

  return (
    <>
      <SharedToastWindowContext value={toastWindow}>
        {children}
      </SharedToastWindowContext>

      <View
        pointerEvents="box-none"
        style={StyleSheet.absoluteFill}
        onLayout={measureWindow}
      >
        <SharedToastWindowContext value={null}>
          <SharedDialogPlaces
            value={{
              ...card,
              keyboardTop,
              windowHeight,
              barAtTop: room.top,
              barAtBottom: room.bottom,
            }}
          >
            {shownToasters.map(function drawToaster({ key, toaster }) {
              return <Fragment key={key}>{toaster}</Fragment>
            })}
          </SharedDialogPlaces>
        </SharedToastWindowContext>
      </View>
    </>
  )
}

// A sheet is as wide as a phone, so its toasts stay in it, above its footer.
export function ToastFloor({
  isOpen,
  height,
  isUnderStatusBar,
  bottomPadding,
  hasFooter,
  children,
}: ToastFloorProps) {
  const { toastWindow, shownToasters } = useWindowToasters(isOpen)
  const [toastsReach, setToastsReach] = useState(0)
  const toastRoom = Math.max(toastsReach - bottomPadding, 0)

  return (
    <>
      <SharedToastWindowContext value={toastWindow}>
        <SharedToastRoom value={toastRoom}>{children}</SharedToastRoom>
      </SharedToastWindowContext>

      {hasFooter == false && toastRoom > 0 && (
        <View style={{ height: toastRoom }} />
      )}

      <SharedToastWindowContext value={null}>
        <SharedDialogPlaces value={null}>
          <SharedToastFloor
            value={{
              height,
              isUnderStatusBar,
              keepsToastsAtBottom: true,
              tellToastsReach: setToastsReach,
            }}
          >
            {shownToasters.map(function drawToaster({ key, toaster }) {
              return <Fragment key={key}>{toaster}</Fragment>
            })}
          </SharedToastFloor>
        </SharedDialogPlaces>
      </SharedToastWindowContext>
    </>
  )
}

// React Native has no portal, so a toaster is handed to the window that shows
// it.
export function MovedToaster({
  toastWindow,
  toasterId,
  isVisiting,
  children,
}: MovedToasterProps) {
  const key = useId()

  useEffect(
    function handOver() {
      toastWindow.showToaster({ key, toasterId, isVisiting, toaster: children })
    },
    [children, isVisiting, key, toasterId, toastWindow],
  )

  useEffect(
    function takeBackWhenGone() {
      return function takeBack() {
        toastWindow.removeToaster(key)
      }
    },
    [key, toastWindow],
  )

  return null
}
