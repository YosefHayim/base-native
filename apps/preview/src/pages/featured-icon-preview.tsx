import { FeaturedIcon } from 'base-native/featured-icon'
import { theme } from 'base-native/theme'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/featured-icon.json'

const featuredIconSizes = [
  { size: 's', caption: copy.small },
  { size: 'm', caption: copy.medium },
  { size: 'l', caption: copy.large },
  { size: 'xl', caption: copy.extraLarge },
] as const

const featuredIconTones = [
  { tone: 'light', caption: copy.light, color: theme.foreground },
  { tone: 'dark', caption: copy.dark, color: theme.primaryForeground },
  { tone: 'outline', caption: copy.outline, color: theme.foreground },
] as const

function PlusMark({ color }: { color: string }) {
  const plusLook = { color, fontSize: theme.titleSize }

  return <Text style={plusLook}>+</Text>
}

function FeaturedIconSizeSample({
  caption,
  size,
}: {
  caption: string
  size: (typeof featuredIconSizes)[number]['size']
}) {
  return (
    <View style={looks.cell}>
      <FeaturedIcon size={size}>
        <PlusMark color={theme.foreground} />
      </FeaturedIcon>
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function showFeaturedIconSize(size: (typeof featuredIconSizes)[number]) {
  return (
    <FeaturedIconSizeSample
      key={size.size}
      caption={size.caption}
      size={size.size}
    />
  )
}

function FeaturedIconToneSample({
  caption,
  color,
  tone,
}: {
  caption: string
  color: string
  tone: (typeof featuredIconTones)[number]['tone']
}) {
  return (
    <View style={looks.cell}>
      <FeaturedIcon tone={tone}>
        <PlusMark color={color} />
      </FeaturedIcon>
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function showFeaturedIconTone(tone: (typeof featuredIconTones)[number]) {
  return (
    <FeaturedIconToneSample
      key={tone.tone}
      caption={tone.caption}
      color={tone.color}
      tone={tone.tone}
    />
  )
}

export function FeaturedIconPreview() {
  return (
    <View style={looks.stack}>
      <View style={looks.row}>
        {featuredIconSizes.map(showFeaturedIconSize)}
      </View>
      <View style={looks.row}>
        {featuredIconTones.map(showFeaturedIconTone)}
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
