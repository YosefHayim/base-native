import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CloudIcon } from '../icons/single/cloud-glyph'
import { Text } from '../words-and-labels/text/text'
import { type InboxWords, useInboxWords } from './inbox-screen/words'

interface OfflineLineProps {
  words?: Partial<InboxWords> | undefined
  style?: StyleProp<ViewStyle>
}

// Says that there is no connection right now.
export function OfflineLine({ words: passedWords, style }: OfflineLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useInboxWords(passedWords)

  return (
    <View style={[styles.offline, style]}>
      <CloudIcon color={design.mutedForeground} height={18} width={18} />
      <Text style={styles.offlineWords}>{words.offline}</Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    offline: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
    },
    offlineWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 14,
      lineHeight: 19,
    },
  })

  return styles
}

prepareStyles(createStyles)
