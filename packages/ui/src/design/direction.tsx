import { type ReactNode, useContext } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from '../motion/entrance'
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
  entrance,
}: DirectionProviderProps) {
  // A whole page with flex can only fill its room when the frame around it does.
  const { flex } = StyleSheet.flatten(style) ?? {}

  return (
    <sharedDirection.Provider value={direction}>
      <Entrance preset={entrance} style={flex != null && { flex }}>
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
