import {
  Marker,
  MarkerContent,
  MarkerIcon,
  type MarkerVariant,
} from 'base-native/marker'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/marker.json'

interface MarkerSampleProps {
  label: string
  variant: MarkerVariant
}

const MARKER_SAMPLES: readonly MarkerSampleProps[] = [
  { label: copy.defaultLabel, variant: 'default' },
  { label: copy.separatorLabel, variant: 'separator' },
  { label: copy.borderLabel, variant: 'border' },
]

function MarkerSample({ label, variant }: MarkerSampleProps) {
  const isDefault = variant == 'default'

  if (isDefault) {
    return (
      <Marker>
        <MarkerIcon>
          <View style={looks.iconDot} />
        </MarkerIcon>
        <MarkerContent>{label}</MarkerContent>
      </Marker>
    )
  }

  return (
    <Marker variant={variant}>
      <MarkerContent>{label}</MarkerContent>
    </Marker>
  )
}

function showMarkerSample(sample: MarkerSampleProps) {
  return (
    <MarkerSample
      key={sample.variant}
      label={sample.label}
      variant={sample.variant}
    />
  )
}

export function MarkerPreview() {
  return (
    <View style={looks.stack}>{MARKER_SAMPLES.map(showMarkerSample)}</View>
  )
}

const sampleWidth = 240

const looks = StyleSheet.create({
  stack: {
    width: sampleWidth,
    gap: theme.dialogGap,
  },
  iconDot: {
    width: theme.switchThumbSmall,
    height: theme.switchThumbSmall,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.mutedForeground,
  },
})
