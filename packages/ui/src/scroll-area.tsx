import type { ReactNode } from 'react'
import {
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

type ScrollBarOrientation = 'vertical' | 'horizontal'

type ScrollBarLook = (typeof looks)['vertical'] | (typeof looks)['horizontal']

interface ScrollAreaProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface ScrollBarProps {
  orientation?: ScrollBarOrientation
  style?: StyleProp<ViewStyle>
}

export function ScrollArea({
  children,
  style,
  entrance = 'rise',
}: ScrollAreaProps) {
  return (
    <Entrance preset={entrance}>
      <View style={[looks.row, style]}>
        <ScrollView showsVerticalScrollIndicator style={looks.viewport}>
          {children}
        </ScrollView>
        <ScrollBar orientation="vertical" />
      </View>
    </Entrance>
  )
}

export function ScrollBar({ orientation = 'vertical', style }: ScrollBarProps) {
  const chosenLook = pickScrollBarLook(orientation)

  return <View style={[looks.bar, chosenLook, style]} />
}

const SCROLL_BAR_THICKNESS = 10

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  viewport: {
    flex: 1,
  },
  bar: {
    alignSelf: 'stretch',
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.border,
  },
  vertical: {
    width: SCROLL_BAR_THICKNESS,
  },
  horizontal: {
    height: SCROLL_BAR_THICKNESS,
  },
})

function pickScrollBarLook(orientation: ScrollBarOrientation): ScrollBarLook {
  switch (orientation) {
    case 'vertical':
      return looks.vertical

    case 'horizontal':
      return looks.horizontal
  }
}
