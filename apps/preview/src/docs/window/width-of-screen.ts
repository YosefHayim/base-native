import { createContext, useContext } from 'react'
import { useWindowDimensions } from 'react-native'

// How wide the screen of a drawn phone is, for everything inside that phone.
// Null outside of one.
export const PhoneScreenWidthContext = createContext<number | null>(null)

// How wide the screen is that an example is shown on: the screen of the drawn
// phone around it, or else the window of the visitor. An example that asked for
// the window would draw itself for a laptop, inside a phone.
export function useWidthOfScreen() {
  const phoneScreenWidth = useContext(PhoneScreenWidthContext)
  const { width: windowWidth } = useWindowDimensions()

  return phoneScreenWidth ?? windowWidth
}
