import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { InfoIcon } from '../icons/single/info-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Text } from '../words-and-labels/text/text'
import {
  type OrderTrackingWords,
  useTrackingWords,
} from './order-tracking-screen/words'

export interface OrderArrival {
  // Large, such as Thursday, 14 January.
  title: string
  // The hours, or how many stops are before yours.
  line?: string
  // The date that was promised before it changed.
  before?: string
  // Why it changed, in one honest sentence.
  reason?: string
}

interface ArrivalTimeProps {
  arrival: OrderArrival
  // Stands over the date. "Arrives" without it.
  arrivesWord?: string
  words?: Partial<OrderTrackingWords> | undefined
  style?: StyleProp<ViewStyle>
}

// The one thing everybody wants to know. When it changes, the old date stays
// visible, so nobody has to remember what was promised.
export function ArrivalTime({
  arrival,
  arrivesWord,
  words: passedWords,
  style,
}: ArrivalTimeProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const words = useTrackingWords(passedWords)
  const { title, line, before, reason } = arrival

  return (
    <View style={[styles.arrival, style]}>
      <View style={styles.arrivesLine}>
        <Text style={styles.arrivesWord}>{arrivesWord ?? words.arrives}</Text>
        {before != null && (
          <Text
            accessibilityLabel={words.before.replace('{date}', before)}
            style={styles.before}
          >
            {before}
          </Text>
        )}
      </View>

      <CrossFade name={title}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
      </CrossFade>

      {line != null && <Text style={styles.line}>{line}</Text>}

      {reason != null && (
        <View style={styles.reason}>
          <InfoIcon color={design.foreground} height={16} width={16} />
          <Text style={styles.reasonWords}>{reason}</Text>
        </View>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    arrival: {
      gap: 4,
    },
    arrivesLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 8,
    },
    arrivesWord: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    before: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
      textDecorationLine: 'line-through',
    },
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    line: {
      color: design.foreground,
      fontSize: 17,
      fontVariant: ['tabular-nums'],
      lineHeight: 24,
    },
    reason: {
      flexDirection: 'row',
      gap: 8,
      paddingTop: 8,
    },
    reasonWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 14,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
