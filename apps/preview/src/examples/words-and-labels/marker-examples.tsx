import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Marker,
  MarkerContent,
  MarkerIcon,
  type MarkerVariant,
} from 'touchmade/marker'

import copy from '@/copy/marker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface MarkerExampleProps {
  api: string
  label: string
  name: string
  variant: MarkerVariant
}

function MarkerExample({ label, variant }: MarkerExampleProps) {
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

function showMarkerExample(example: MarkerExampleProps) {
  return (
    <ExampleCase
      api={example.api}
      key={example.variant}
      name={example.name}
      span="third"
    >
      <View style={looks.line}>
        <MarkerExample
          api={example.api}
          label={example.label}
          name={example.name}
          variant={example.variant}
        />
      </View>
    </ExampleCase>
  )
}

export function MarkerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.variantsNote} title={copy.variantsTitle}>
        {MARKER_EXAMPLES.map(showMarkerExample)}
      </ExampleGroup>
    </ExampleBoard>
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

const MARKER_EXAMPLES: readonly MarkerExampleProps[] = [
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
