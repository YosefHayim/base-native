import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { CheckMark } from '../icons/check-mark'
import { Text } from '../words-and-labels/text'

interface SentLineProps {
  line: string
}

// Takes the place of the button, so nobody sends the same request again.
export function SentLine({ line }: SentLineProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <View style={looks.line}>
      <View aria-hidden style={looks.mark}>
        <CheckMark color={design.primaryForeground} />
      </View>
      <Text style={looks.words}>{line}</Text>
    </View>
  )
}

const MARK_SIDE = 24

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
