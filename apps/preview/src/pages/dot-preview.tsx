import { Dot } from 'base-native/dot'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/dot.json'

const dotSizes = [
  { size: 's', caption: copy.small },
  { size: 'm', caption: copy.medium },
  { size: 'l', caption: copy.large },
  { size: 'xl', caption: copy.extraLarge },
] as const

function DotSample({
  caption,
  size,
}: {
  caption: string
  size: (typeof dotSizes)[number]['size']
}) {
  return (
    <View style={looks.cell}>
      <Dot size={size} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function showDotSample(size: (typeof dotSizes)[number]) {
  return <DotSample key={size.size} caption={size.caption} size={size.size} />
}

export function DotPreview() {
  return <View style={looks.row}>{dotSizes.map(showDotSample)}</View>
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.dialogGap,
  },
  cell: {
    alignItems: 'center',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
