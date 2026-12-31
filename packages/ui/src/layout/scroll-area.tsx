import type { ReactNode } from 'react'
import {
  ScrollView,
  type ScrollViewProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance, type EntrancePreset } from '../motion/entrance/entrance'
import { splitPlace } from '../motion/style-places'

type ScrollBarOrientation = 'vertical' | 'horizontal'

type ScrollBarLook = Styles['vertical'] | Styles['horizontal']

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
  const styles = useStyles(createStyles)

  const { place, look } = splitPlace(style, styles.row)

  return (
    <Entrance preset={entrance} style={place}>
      <View style={look}>
        <ScrollView
          keyboardShouldPersistTaps={keyboardShouldPersistTaps}
          showsVerticalScrollIndicator
          style={styles.viewport}
        >
          {children}
        </ScrollView>
      </View>
    </Entrance>
  )
}

export function ScrollBar({ orientation = 'vertical', style }: ScrollBarProps) {
  const styles = useStyles(createStyles)
  const chosenLook = pickScrollBarLook(orientation, styles)

  return <View style={[styles.bar, chosenLook, style]} />
}

const SCROLL_BAR_THICKNESS = 10

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickScrollBarLook(
  orientation: ScrollBarOrientation,
  styles: Styles,
): ScrollBarLook {
  switch (orientation) {
    case 'vertical':
      return styles.vertical

    case 'horizontal':
      return styles.horizontal
  }
}

prepareStyles(createStyles)
