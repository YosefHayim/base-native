import { createContext, useContext } from 'react'
import { useWindowDimensions } from 'react-native'

// How wide the screen of the drawn phone is. Null for whatever stands on the
// page itself.
export const PhoneScreenWidthContext = createContext<number | null>(null)

// The width a sample has to fit. In the picture of a phone that is the phone:
// with the window of a laptop, the picture would change when the page wakes up.
export function useWidthOfWindow() {
  const phoneScreenWidth = useContext(PhoneScreenWidthContext)
  const { width: pageWidth } = useWindowDimensions()

  return phoneScreenWidth ?? pageWidth
}
