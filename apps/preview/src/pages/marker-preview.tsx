import { design } from 'base-native/design'
import {
  Marker,
  MarkerContent,
  MarkerIcon,
  type MarkerVariant,
} from 'base-native/marker'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/marker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface MarkerSampleProps {
  api: string
  label: string
  name: string
  variant: MarkerVariant
}

function MarkerSample({ label, variant }: MarkerSampleProps) {
  const isDefault = variant == 'default'

  if (isDefault) {
    return (
      <Marker entrance="none">
        <MarkerIcon>
          <View style={looks.iconDot} />
        </MarkerIcon>

        <MarkerContent>{label}</MarkerContent>
      </Marker>
    )
  }

  return (
    <Marker entrance="none" variant={variant}>
      <MarkerContent>{label}</MarkerContent>
    </Marker>
  )
}

function showMarkerSample(sample: MarkerSampleProps) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.variant}
      name={sample.name}
      span="third"
    >
      <View style={looks.line}>
        <MarkerSample
          api={sample.api}
          label={sample.label}
          name={sample.name}
          variant={sample.variant}
        />
      </View>
    </SampleCase>
  )
}

export function MarkerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.variantsNote} title={copy.variantsTitle}>
        {MARKER_SAMPLES.map(showMarkerSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  line: {
    width: '100%',
  },
  iconDot: {
    width: design.switchThumbSmall,
    height: design.switchThumbSmall,
    borderRadius: design.radiusMedium,
    backgroundColor: design.mutedForeground,
  },
})

const MARKER_SAMPLES: readonly MarkerSampleProps[] = [
  {
    api: copy.defaultApi,
    label: copy.defaultLabel,
    name: copy.defaultName,
    variant: 'default',
  },
  {
    api: copy.separatorApi,
    label: copy.separatorLabel,
    name: copy.separatorName,
    variant: 'separator',
  },
  {
    api: copy.borderApi,
    label: copy.borderLabel,
    name: copy.borderName,
    variant: 'border',
  },
]
