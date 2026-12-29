import {
  createContext,
  Fragment,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { useKeyboardTop } from '../hooks/use-keyboard-top'
import { useModalRoom } from '../overlays/modal-room'
import type { DialogPlaces } from './toast-place'

type CardPlaces = Pick<
  DialogPlaces,
  'cardTop' | 'cardBottom' | 'headingBottom' | 'footerTop'
>

interface ToastWindowProps {
  card: CardPlaces
  children: ReactNode
}

interface MovedToasterProps {
  children: ReactNode
}

interface ToastFloorProps {
  height: number
  children: ReactNode
}

interface WindowToaster {
  key: string
  toaster: ReactNode
}

interface SharedToastWindow {
  showToaster: (shown: WindowToaster) => void
  removeToaster: (key: string) => void
}

const sharedToastWindow = createContext<SharedToastWindow | null>(null)
const sharedDialogPlaces = createContext<DialogPlaces | null>(null)
const sharedFloorHeight = createContext(0)

// How much at the bottom of a sheet belongs to its footer and the phone.
export function useToastFloorHeight(): number {
  return useContext(sharedFloorHeight)
}

// The dialog that toasts must stay clear of, or null on a page.
export function useDialogPlaces(): DialogPlaces | null {
  return useContext(sharedDialogPlaces)
}

export function useIsInsideDialogCard(): boolean {
  return useContext(sharedToastWindow) != null
}

// Draws the card of a dialog, and beside it a layer as large as the window for
// the toasters that were written inside the card.
export function ToastWindow({ card, children }: ToastWindowProps) {
  const keyboardTop = useKeyboardTop()
  const room = useModalRoom()
  const [windowHeight, setWindowHeight] = useState(0)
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

  function measureWindow(event: LayoutChangeEvent) {
    setWindowHeight(event.nativeEvent.layout.height)
  }

  return (
    <>
      <sharedToastWindow.Provider value={toastWindow}>
        {children}
      </sharedToastWindow.Provider>

      <View
        pointerEvents="box-none"
        style={StyleSheet.absoluteFill}
        onLayout={measureWindow}
      >
        <sharedToastWindow.Provider value={null}>
          <sharedDialogPlaces.Provider
            value={{
              ...card,
              keyboardTop,
              windowHeight,
              barAtTop: room.top,
              barAtBottom: room.bottom,
            }}
          >
            {toasters.map(function drawToaster({ key, toaster }) {
              return <Fragment key={key}>{toaster}</Fragment>
            })}
          </sharedDialogPlaces.Provider>
        </sharedToastWindow.Provider>
      </View>
    </>
  )
}

// A sheet is as wide as a phone, so its toasts stay in it, above its footer.
export function ToastFloor({ height, children }: ToastFloorProps) {
  return (
    <sharedToastWindow.Provider value={null}>
      <sharedDialogPlaces.Provider value={null}>
        <sharedFloorHeight.Provider value={height}>
          {children}
        </sharedFloorHeight.Provider>
      </sharedDialogPlaces.Provider>
    </sharedToastWindow.Provider>
  )
}

// React Native has no portal, so the card hands its toaster to the window.
export function MovedToaster({ children }: MovedToasterProps) {
  const key = useId()
  const toastWindow = useContext(sharedToastWindow)

  useEffect(
    function handOver() {
      toastWindow?.showToaster({ key, toaster: children })
    },
    [children, key, toastWindow],
  )

  useEffect(
    function takeBackWhenGone() {
      return function takeBack() {
        toastWindow?.removeToaster(key)
      }
    },
    [key, toastWindow],
  )

  return null
}
