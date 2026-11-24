import { RatingBadge } from 'base-native/rating-badge'
import { RatingStars } from 'base-native/rating-stars'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/rating.json'

const ratingSamples = [
  { caption: copy.empty, value: 0 },
  { caption: copy.partial, value: 3.5 },
  { caption: copy.full, value: 5 },
] as const

function RatingSample({ caption, value }: { caption: string; value: number }) {
  return (
    <View style={looks.cell}>
      <RatingStars value={value} />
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
  return (
    <View style={looks.stack}>
      <View style={looks.row}>{ratingSamples.map(showRatingSample)}</View>

      <RatingBadge
        subtitle={copy.badgeSubtitle}
        title={copy.badgeTitle}
        value={5}
      />

      <View style={looks.darkPlate}>
        <RatingBadge
          subtitle={copy.badgeSubtitle}
          title={copy.badgeTitle}
          tone="light"
          value={5}
        />
        <Text style={looks.lightCaption}>{copy.light}</Text>
      </View>
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
  },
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
  darkPlate: {
    alignSelf: 'flex-start',
    gap: theme.captionGap,
    padding: theme.dialogGap,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.foreground,
  },
  lightCaption: {
    color: theme.background,
    fontSize: theme.labelSize,
  },
})
