import { RatingBadge } from 'base-native/rating-badge'
import { RatingStars } from 'base-native/rating-stars'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/rating.json'

const ratingSamples = [
  { value: 0, caption: copy.empty },
  { value: 3.5, caption: copy.partial },
  { value: 5, caption: copy.full },
] as const

function RatingSample({ caption, value }: { caption: string; value: number }) {
  return (
    <View style={looks.cell}>
      <RatingStars value={value} />
      <RatingBadge value={value} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function showRatingSample(sample: (typeof ratingSamples)[number]) {
  return (
    <RatingSample
      key={sample.caption}
      caption={sample.caption}
      value={sample.value}
    />
  )
}

export function RatingPreview() {
  return <View style={looks.row}>{ratingSamples.map(showRatingSample)}</View>
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  cell: {
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
