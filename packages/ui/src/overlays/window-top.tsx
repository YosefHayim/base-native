import { createContext, type ReactNode, useContext } from 'react'

import { readStatusBarHeight } from '../device/status-bar-height'

interface WindowTopProps {
  // Whether the window around the children starts above the status bar.
  coversBars: boolean
  children: ReactNode
}

const sharedWindowTop = createContext(0)

// How much higher than a plain window this one starts. Android measures every
// place from the top of its own window, so a panel that opens from here has to
// take this off the place of its button.
export function useWindowTop(): number {
  return useContext(sharedWindowTop)
}

export function WindowTop({ coversBars, children }: WindowTopProps) {
  let windowTop = 0

  if (coversBars) {
    windowTop = readStatusBarHeight()
  }

  return (
    <sharedWindowTop.Provider value={windowTop}>
      {children}
    </sharedWindowTop.Provider>
  )
}
