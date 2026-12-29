import type { ReactNode } from 'react'
import {
  ScrollView,
  type ScrollViewProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'

type ScrollBarOrientation = 'vertical' | 'horizontal'

type ScrollBarLook = Looks['vertical'] | Looks['horizontal']

interface ScrollAreaProps
  extends Pick<ScrollViewProps, 'keyboardShouldPersistTaps'> {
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
  keyboardShouldPersistTaps = 'never',
  style,
  entrance,
}: ScrollAreaProps) {
  const looks = useLooks(describeLooks)

  return (
    <Entrance preset={entrance}>
      <View style={[looks.row, style]}>
        <ScrollView
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
          showsVerticalScrollIndicator
          style={looks.viewport}
        >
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

function describeLooks(design: Design) {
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
      borderRadius: design.radiusLarge,
      backgroundColor: design.border,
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
