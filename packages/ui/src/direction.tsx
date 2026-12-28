import { type ReactNode, useContext } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { sharedDirection } from './shared-direction'

export type Direction = 'ltr' | 'rtl'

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
  return (
    <sharedDirection.Provider value={direction}>
      <Entrance dir={direction} preset={entrance} style={style}>
        {children}
      </Entrance>
    </sharedDirection.Provider>
  )
}

export function useDirection(): Direction {
  return useContext(sharedDirection)
}
