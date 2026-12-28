// What React Native Web understands and React Native's own types leave out.
import 'react-native'

declare module 'react-native' {
  interface ViewProps {
    dir?: 'ltr' | 'rtl'
    inert?: boolean
  }

  interface ViewStyle {
    touchAction?: 'none' | 'pan-y'
  }
}
