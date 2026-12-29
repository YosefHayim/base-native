import { StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'

interface ScreenOfflineNoteProps {
  words: string
}

// Stands under the title and says what still works without a connection.
export function ScreenOfflineNote({ words }: ScreenOfflineNoteProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <View accessibilityLiveRegion="polite" style={looks.note}>
      <Icon color={design.foreground} height={18} name="cloud" width={18} />
      <Text style={looks.words}>{words}</Text>
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
