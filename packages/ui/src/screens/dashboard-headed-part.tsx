import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { PartHeading } from './dashboard-screen-lines'

interface HeadedPartProps {
  // Without it, the lines stand on their own.
  title?: string | undefined
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function HeadedPart({ title, children, style }: HeadedPartProps) {
  const styles = useStyles(createStyles)

  if (title == null) {
    return <View style={style}>{children}</View>
  }

  return (
    <View style={style}>
      <PartHeading>{title}</PartHeading>
      <View style={styles.headed}>
        <View style={styles.withoutFirstLine}>{children}</View>
      </View>
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    // The heading already divides, so the first line is cut off.
    // It also leaves room for the ring of the keys beside the words.
    headed: {
      overflow: 'hidden',
      marginHorizontal: -8,
      paddingHorizontal: 8,
    },
    withoutFirstLine: {
      marginTop: -1,
    },
  })

  return styles
}

prepareStyles(createStyles)
