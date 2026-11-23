import { Badge, type BadgeVariant } from 'base-native/badge'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/badge.json'

interface BadgeSample {
  id: string
  variant: BadgeVariant
  label: string
}

const BADGE_SAMPLES: readonly BadgeSample[] = [
  { id: 'default', variant: 'default', label: copy.defaultLabel },
  { id: 'secondary', variant: 'secondary', label: copy.secondaryLabel },
  { id: 'destructive', variant: 'destructive', label: copy.destructiveLabel },
  { id: 'outline', variant: 'outline', label: copy.outlineLabel },
  { id: 'ghost', variant: 'ghost', label: copy.ghostLabel },
  { id: 'link', variant: 'link', label: copy.linkLabel },
]

function showBadgeSample(sample: BadgeSample) {
  return (
    <Badge key={sample.id} variant={sample.variant}>
      {sample.label}
    </Badge>
  )
}

export function BadgePreview() {
  return <View style={looks.row}>{BADGE_SAMPLES.map(showBadgeSample)}</View>
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
})
