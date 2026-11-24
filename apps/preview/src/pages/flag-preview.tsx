import { Flag, listFlagCodes } from 'base-native/flag'
import { theme } from 'base-native/theme'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/flag.json'

const flagSampleSide = 40
const rectangleSampleWidth = 60
const flagCellWidth = 64

const flagCodes = listFlagCodes()

const FLAG_SAMPLES = [
  { code: 'IL', caption: copy.israel },
  { code: 'US', caption: copy.unitedStates },
  { code: 'JP', caption: copy.japan },
] as const

const FLAG_SHAPES = [
  {
    shape: 'rectangle',
    caption: copy.rectangle,
    width: rectangleSampleWidth,
  },
  { shape: 'square', caption: copy.square, width: flagSampleSide },
  { shape: 'circle', caption: copy.circle, width: flagSampleSide },
] as const

const FLAG_SIZES = [
  { size: 's', caption: copy.small },
  { size: 'm', caption: copy.medium },
  { size: 'l', caption: copy.large },
  { size: 'xl', caption: copy.extraLarge },
] as const

interface FlagShapeSampleProps {
  caption: string
  code: string
  shape: (typeof FLAG_SHAPES)[number]['shape']
  width: number
}

function FlagShapeSample({
  caption,
  code,
  shape,
  width,
}: FlagShapeSampleProps) {
  return (
    <View style={looks.shape}>
      <Flag code={code} height={flagSampleSide} shape={shape} width={width} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

interface FlagSampleProps {
  caption: string
  code: string
}

function FlagSample({ caption, code }: FlagSampleProps) {
  function showFlagShape(shape: (typeof FLAG_SHAPES)[number]) {
    return (
      <FlagShapeSample
        key={shape.shape}
        caption={shape.caption}
        code={code}
        shape={shape.shape}
        width={shape.width}
      />
    )
  }

  return (
    <View style={looks.sample}>
      <Text style={looks.sampleTitle}>{caption}</Text>
      <View style={looks.row}>{FLAG_SHAPES.map(showFlagShape)}</View>
    </View>
  )
}

interface FlagSizeSampleProps {
  caption: string
  size: (typeof FLAG_SIZES)[number]['size']
}

function FlagSizeSample({ caption, size }: FlagSizeSampleProps) {
  return (
    <View style={looks.shape}>
      <Flag code="IL" size={size} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function showFlagSize(size: (typeof FLAG_SIZES)[number]) {
  return (
    <FlagSizeSample key={size.size} caption={size.caption} size={size.size} />
  )
}

function showFlagSample(sample: (typeof FLAG_SAMPLES)[number]) {
  return (
    <FlagSample key={sample.code} caption={sample.caption} code={sample.code} />
  )
}

function showFlagCode(code: string) {
  return (
    <View key={code} style={looks.cell}>
      <Flag code={code} />
      <Text style={looks.code}>{code}</Text>
    </View>
  )
}

export function FlagPreview() {
  return (
    <ScrollView contentContainerStyle={looks.content} style={looks.scroll}>
      {FLAG_SAMPLES.map(showFlagSample)}
      <View style={looks.row}>{FLAG_SIZES.map(showFlagSize)}</View>
      <View style={looks.grid}>{flagCodes.map(showFlagCode)}</View>
    </ScrollView>
  )
}

const looks = StyleSheet.create({
  scroll: {
    alignSelf: 'stretch',
    flex: 1,
  },
  content: {
    gap: theme.dialogGap,
  },
  sample: {
    gap: theme.captionGap,
  },
  sampleTitle: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: theme.dialogGap,
  },
  shape: {
    alignItems: 'center',
    gap: theme.captionGap,
  },
  caption: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.captionGap,
  },
  cell: {
    alignItems: 'center',
    gap: theme.captionGap,
    width: flagCellWidth,
  },
  code: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
