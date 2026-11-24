import { Button } from 'base-native/button'
import {
  ContentDivider,
  Separator,
  type SeparatorOrientation,
} from 'base-native/separator'
import { theme } from 'base-native/theme'
import type { ReactElement } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/separator.json'

interface SeparatorSampleProps {
  label: string
  orientation: SeparatorOrientation
}

type GalleryDividerKind = 'singleLine' | 'backgroundFill'

interface DividerSample {
  caption: string
  kind: GalleryDividerKind
}

const separatorSamples: readonly SeparatorSampleProps[] = [
  { label: copy.horizontal, orientation: 'horizontal' },
  { label: copy.vertical, orientation: 'vertical' },
]

const dividerSamples: readonly DividerSample[] = [
  { caption: copy.singleLineCaption, kind: 'singleLine' },
  { caption: copy.filledBandCaption, kind: 'backgroundFill' },
]

function SeparatorSample({ label, orientation }: SeparatorSampleProps) {
  const isVertical = orientation == 'vertical'

  if (isVertical) {
    return (
      <View style={looks.hairline}>
        <Text style={looks.label}>{label}</Text>
        <Separator orientation={orientation} />
      </View>
    )
  }

  return (
    <View style={looks.hairline}>
      <Text style={looks.label}>{label}</Text>
      <View style={looks.line}>
        <Separator orientation={orientation} />
      </View>
    </View>
  )
}

function showSeparatorSample(sample: SeparatorSampleProps) {
  return (
    <SeparatorSample
      key={sample.orientation}
      label={sample.label}
      orientation={sample.orientation}
    />
  )
}

function showDividerChild(kind: GalleryDividerKind): ReactElement {
  switch (kind) {
    case 'singleLine':
      return <Button label={copy.insert} variant="outline" />

    case 'backgroundFill':
      return <Text style={looks.bandLabel}>{copy.pinnedLabel}</Text>
  }
}

function showDividerSample(sample: DividerSample) {
  const dividerChild = showDividerChild(sample.kind)

  return (
    <View key={sample.kind} style={looks.sample}>
      <Text style={looks.caption}>{sample.caption}</Text>
      <ContentDivider kind={sample.kind}>{dividerChild}</ContentDivider>
    </View>
  )
}

export function SeparatorPreview() {
  return (
    <View style={looks.stack}>
      {separatorSamples.map(showSeparatorSample)}
      {dividerSamples.map(showDividerSample)}
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    width: theme.dialogMaxWidth,
    gap: theme.dialogGap,
  },
  sample: {
    width: '100%',
    gap: theme.captionGap,
  },
  hairline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  line: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  bandLabel: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
  },
})
