import { createContext, type ReactNode, useContext } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'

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
  entrance?: EntrancePreset
}

export function DirectionProvider({
  children,
  direction = DEFAULT_DIRECTION,
  style,
  entrance = 'rise',
}: DirectionProviderProps) {
  return (
    <Entrance preset={entrance}>
      <sharedDirection.Provider value={direction}>
        <View dir={direction} style={style}>
          {children}
        </View>
      </sharedDirection.Provider>
    </Entrance>
  )
}

export function useDirection(): Direction {
  return useContext(sharedDirection)
}
