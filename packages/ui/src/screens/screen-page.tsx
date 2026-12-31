import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { ScreenFrame, type ScreenFrameProps } from './screen-frame'

// A whole page that starts at its top: the way back, a title and your areas.
type ScreenPageProps = Omit<ScreenFrameProps, 'placement' | 'keepsPlace'>

export function ScreenPage({
  title,
  line,
  picture,
  children,
  ...settings
}: ScreenPageProps) {
  const styles = useStyles(createStyles)

  return (
    <ScreenFrame {...settings}>
      {picture}

      {title != null && (
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {line != null && <Text style={styles.line}>{line}</Text>}
        </View>
      )}

      {children}
    </ScreenFrame>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    heading: {
      gap: 8,
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
  })

  return styles
}

prepareStyles(createStyles)
