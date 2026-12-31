import { StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { CheckMark } from '../../icons/check-mark'
import { Text } from '../../words-and-labels/text/text'

interface SentLineProps {
  line: string
}

// Takes the place of the button, so nobody sends the same request again.
export function SentLine({ line }: SentLineProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View style={styles.line}>
      <View aria-hidden style={styles.mark}>
        <CheckMark color={design.primaryForeground} />
      </View>
      <Text style={styles.words}>{line}</Text>
    </View>
  )
}

const MARK_SIDE = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    line: {
      minHeight: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    mark: {
      width: MARK_SIDE,
      height: MARK_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: MARK_SIDE / 2,
      backgroundColor: design.primary,
    },
    words: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      lineHeight: 24,
    },
  })

  return styles
}

prepareStyles(createStyles)
