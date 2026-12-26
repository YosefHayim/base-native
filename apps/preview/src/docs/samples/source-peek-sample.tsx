import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/source-peek.json'

export function SourcePeekSample() {
  return (
    <View style={looks.scene}>
      <View style={looks.line}>
        <Text style={looks.words}>{copy.sampleBefore}</Text>
        <View style={looks.chip}>
          <Text style={looks.number}>1</Text>
        </View>
      </View>

      <View style={looks.card}>
        <Text style={looks.quote}>
          {copy.sampleQuoteStart}
          <Text style={looks.marked}>{copy.sampleQuoteMarked}</Text>
          {copy.sampleQuoteEnd}
        </Text>
      </View>
    </View>
  )
}

const markerYellow = 'rgba(255, 210, 30, 0.42)'

const looks = StyleSheet.create({
  scene: {
    width: 210,
    alignSelf: 'center',
    alignItems: 'flex-end',
    gap: 7,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  words: {
    color: theme.foreground,
    fontSize: 14,
    letterSpacing: -0.1,
  },
  chip: {
    width: 16,
    height: 16,
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: theme.primary,
  },
  number: {
    color: theme.primaryForeground,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 16,
  },
  card: {
    width: 190,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusPanel,
    borderCurve: 'continuous',
    backgroundColor: theme.background,
    boxShadow: theme.panelShadow,
  },
  quote: {
    color: theme.mutedForeground,
    fontSize: 14,
    lineHeight: 21,
  },
  marked: {
    color: theme.foreground,
    borderRadius: 3,
    backgroundColor: markerYellow,
  },
})
