import { createContext, type ReactNode, useContext } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

export type Direction = 'ltr' | 'rtl'

// React Native's View types omit dir. React Native Web forwards it to the element.
declare module 'react-native' {
  interface ViewProps {
    dir?: Direction
  }
}

const DEFAULT_DIRECTION: Direction = 'ltr'

const sharedDirection = createContext<Direction>(DEFAULT_DIRECTION)

interface DirectionProviderProps {
  children: ReactNode
  direction?: Direction
  style?: StyleProp<ViewStyle>
}

export function DirectionProvider({
  children,
  direction = DEFAULT_DIRECTION,
  style,
}: DirectionProviderProps) {
  return (
    <sharedDirection.Provider value={direction}>
      <View dir={direction} style={style}>
        {children}
      </View>
    </sharedDirection.Provider>
  )
}

export function useDirection(): Direction {
  return useContext(sharedDirection)
}
