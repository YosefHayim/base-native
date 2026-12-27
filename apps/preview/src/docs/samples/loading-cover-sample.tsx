import { LoadingCover } from 'base-native/loading-cover'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/loading-cover.json'

export function LoadingCoverSample() {
  return (
    <LoadingCover busy={true} label={copy.showcaseBusy}>
      <View style={looks.card}>
        <Text style={looks.title}>{copy.showcaseRoute}</Text>
        <Text style={looks.time}>{copy.showcaseMorningLeaves}</Text>
        <Text style={looks.line}>{copy.showcaseDay}</Text>
      </View>
    </LoadingCover>
  )
}

const looks = StyleSheet.create({
  card: {
    width: 208,
    gap: 6,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusExtraLarge,
    borderCurve: 'continuous',
  },
  title: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '600',
  },
  time: {
    color: theme.foreground,
    fontSize: 24,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
})
