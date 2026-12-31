import { type ReactNode, useContext } from 'react'
import {
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { SharedDirection } from './shared-direction'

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

  // A browser follows dir. A phone only knows the style.
  let phoneStyle: ViewStyle | undefined

  if (Platform.OS != 'web') {
    phoneStyle = { direction }
  }

  return (
    <SharedDirection value={direction}>
      <Entrance preset={entrance} style={flex != null && { flex }}>
        <View dir={direction} style={[phoneStyle, style]}>
          {children}
        </View>
      </Entrance>
    </SharedDirection>
  )
}

export function useDirection(): Direction {
  return useContext(SharedDirection)
}
