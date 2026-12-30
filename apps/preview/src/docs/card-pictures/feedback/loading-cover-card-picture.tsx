import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { LoadingCover } from 'touchmade/loading-cover'

import copy from '@/copy/loading-cover.json'

export function LoadingCoverCardPicture() {
  return (
    <LoadingCover busy={true} label={copy.showcaseBusy}>
      <View style={styles.card}>
        <Text style={styles.title}>{copy.showcaseRoute}</Text>
        <Text style={styles.time}>{copy.showcaseMorningLeaves}</Text>
        <Text style={styles.line}>{copy.showcaseDay}</Text>
      </View>
    </LoadingCover>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 208,
    gap: 6,
    padding: 16,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusExtraLarge,
    borderCurve: 'continuous',
  },
  title: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  time: {
    color: design.foreground,
    fontSize: 24,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
