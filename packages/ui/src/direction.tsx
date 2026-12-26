import { type ReactNode, useContext } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { sharedDirection } from './shared-direction'

export type Direction = 'ltr' | 'rtl'

// React Native's View types omit dir. React Native Web forwards it to the element.
declare module 'react-native' {
  interface ViewProps {
    dir?: Direction
  }
}

interface DirectionProviderProps {
  children: ReactNode
  direction?: Direction
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function DirectionProvider({
  children,
  direction = 'ltr',
  style,
  entrance = 'rise',
}: DirectionProviderProps) {
  return (
    <sharedDirection.Provider value={direction}>
      <Entrance preset={entrance}>
        <View dir={direction} style={style}>
          {children}
        </View>
      </Entrance>
    </sharedDirection.Provider>
  )
}

export function useDirection(): Direction {
  return useContext(sharedDirection)
}
