import { StyleSheet, Text, View } from 'react-native'

import { type RatingSize, RatingStars } from './rating-stars'
import { theme } from './theme'

interface RatingBadgeProps {
  value: number
  size?: RatingSize
}

export function RatingBadge({ value, size = 'm' }: RatingBadgeProps) {
  const shownRating = value.toFixed(1)

  return (
    <View style={looks.row}>
      <Text style={looks.label}>{shownRating}</Text>
      <RatingStars size={size} value={value} />
    </View>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.actionGap,
    backgroundColor: theme.accent,
    borderRadius: theme.radiusLarge,
    paddingHorizontal: theme.fieldPaddingHorizontal,
    paddingVertical: theme.captionGap,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
})
