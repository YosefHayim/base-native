import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { GlowBorder } from 'touchmade/glow-border'

import copy from '@/copy/glow-border.json'

export function GlowBorderCardPicture() {
  return (
    <GlowBorder radius={CORNERS} thickness={2}>
      <View style={styles.card}>
        <Text style={styles.title}>{copy.sampleTitle}</Text>
        <Text style={styles.line}>{copy.sampleLine}</Text>
      </View>
    </GlowBorder>
  )
}

const CORNERS = 14

const styles = StyleSheet.create({
  card: {
    minWidth: 164,
    gap: 4,
    padding: 18,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: CORNERS,
    borderCurve: 'continuous',
    backgroundColor: design.card,
  },
  title: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
  },
})
