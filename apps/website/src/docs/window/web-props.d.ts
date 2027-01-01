export {}

// React Native's View types omit these. React Native Web writes them on the
// element.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
    'aria-current'?: boolean | 'page' | 'step' | 'true' | undefined
    'aria-keyshortcuts'?: string
    'aria-pressed'?: boolean | undefined
  }

  interface ViewStyle {
    order?: number
    visibility?: 'hidden'
  }
}
