import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Platform } from 'react-native'

interface MenuState {
  isOpen: boolean
  // Longer than `isOpen`: it lasts until the thread is back in its button.
  isWindowOpen: boolean
}

// An iPhone shows no dialog and no sheet while the window of the menu is up. So
// on a phone a chosen row waits until that window is gone.
export function useChosenRow({ isOpen, isWindowOpen }: MenuState) {
  const chosenRow = useRef<(() => void) | null>(null)
  const [isRowWaiting, setIsRowWaiting] = useState(false)
  // Only an iPhone needs a moment to take the window away, and says when it did.
  const isWaitingForIPhone = isRowWaiting && Platform.OS == 'ios'
  const canRunRow =
    isRowWaiting && isWindowOpen == false && Platform.OS != 'ios'

  function keepRow(runRow: () => void) {
    chosenRow.current = runRow
    setIsRowWaiting(true)
  }

  function forgetRow() {
    chosenRow.current = null
    setIsRowWaiting(false)
  }

  function runKeptRow() {
    const runRow = chosenRow.current

    // First forgotten: a row can take its own menu away, and must not run twice.
    forgetRow()
    runRow?.()
  }

  const forgetOldRow = useEffectEvent(forgetRow)
  const runRowNow = useEffectEvent(runKeptRow)

  // Whoever opened it, the menu starts anew.
  useLayoutEffect(
    function startAnew() {
      if (isOpen) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the app can open the menu too
        forgetOldRow()
      }
    },
    [isOpen],
  )

  useEffect(
    function runAfterWindow() {
      if (canRunRow) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the row waits for the window to leave the screen
        runRowNow()
      }
    },
    [canRunRow],
  )

  const runRowOfClosingMenu = useEffectEvent(function runRowOfClosingMenu() {
    // The app kept the menu open after the choice, so nobody waits for it now.
    if (isOpen && isRowWaiting) {
      return
    }

    runKeptRow()
  })

  // The app can take the button away while the menu closes. The row was chosen
  // all the same.
  useEffect(function watchForLeaving() {
    return function runBeforeLeaving() {
      runRowOfClosingMenu()
    }
  }, [])

  return {
    forgetRow,
    isRowWaiting,
    keepRow,
    needsWindow: isWindowOpen || isWaitingForIPhone,
    runKeptRow,
  }
}
