import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { CloudIcon } from '../icons/single/cloud-glyph'
import { Text } from '../words-and-labels/text/text'

interface ScreenOfflineNoteProps {
  words: string
}

// Stands under the title and says what still works without a connection.
export function ScreenOfflineNote({ words }: ScreenOfflineNoteProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View accessibilityLiveRegion="polite" style={styles.note}>
      <CloudIcon color={design.foreground} height={18} width={18} />
      <Text style={styles.words}>{words}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    note: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
    },
    words: {
      flex: 1,
      color: design.foreground,
      fontSize: 14,
      lineHeight: 19,
    },
  })

  return styles
}

prepareStyles(createStyles)
