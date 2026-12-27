import type { ViewStyle } from 'react-native'

// React Native's own types leave out touchAction. Expo Router and React Native Web
// add it, each in another way, so a declaration here would clash with one of them.
interface TouchStyle extends ViewStyle {
  touchAction: 'none' | 'pan-y'
}

const upAndDown: TouchStyle = { touchAction: 'pan-y' }
const nothing: TouchStyle = { touchAction: 'none' }

// In a browser, a finger that moves up or down here still scrolls the page.
export const scrollsUpAndDown: ViewStyle = upAndDown

// In a browser, a finger here never scrolls the page.
export const neverScrolls: ViewStyle = nothing
