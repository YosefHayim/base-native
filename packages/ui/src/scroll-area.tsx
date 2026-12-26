import type { ReactNode } from 'react'
import {
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

type ScrollBarOrientation = 'vertical' | 'horizontal'

type ScrollBarLook = Looks['vertical'] | Looks['horizontal']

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
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance}>
      <View style={[looks.row, style]}>
        <ScrollView showsVerticalScrollIndicator style={looks.viewport}>
          {children}
        </ScrollView>
      </View>
    </Entrance>
  )
}

export function ScrollBar({ orientation = 'vertical', style }: ScrollBarProps) {
  const looks = useLooks(describeLooks)
  const chosenLook = pickScrollBarLook(orientation, looks)

  return <View style={[looks.bar, chosenLook, style]} />
}

const SCROLL_BAR_THICKNESS = 10

function describeLooks(theme: Theme) {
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

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickScrollBarLook(
  orientation: ScrollBarOrientation,
  looks: Looks,
): ScrollBarLook {
  switch (orientation) {
    case 'vertical':
      return looks.vertical

    case 'horizontal':
      return looks.horizontal
  }
}

prepareLooks(describeLooks)
