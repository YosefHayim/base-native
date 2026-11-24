import { FileIcon, listFileIconKinds } from 'base-native/file-icon'
import { theme } from 'base-native/theme'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/file-icon.json'

const fileCellWidth = 88
const fileIconKinds = listFileIconKinds()

const TONE_SAMPLES = [
  { kind: 'pdf', caption: copy.pdf },
  { kind: 'mp4', caption: copy.mp4 },
  { kind: 'mp3', caption: copy.mp3 },
] as const

const FILE_ICON_TONES = [
  { tone: 'default', caption: copy.defaultTone },
  { tone: 'gray', caption: copy.grayTone },
  { tone: 'solid', caption: copy.solidTone },
] as const

const FILE_ICON_SIZES = [
  { size: 's', caption: copy.small },
  { size: 'm', caption: copy.medium },
  { size: 'l', caption: copy.large },
  { size: 'xl', caption: copy.extraLarge },
] as const

interface FileToneSampleProps {
  caption: string
  kind: string
  tone: (typeof FILE_ICON_TONES)[number]['tone']
}

function FileToneSample({ caption, kind, tone }: FileToneSampleProps) {
  return (
    <View style={looks.tone}>
      <FileIcon kind={kind} tone={tone} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

interface FileSampleProps {
  caption: string
  kind: string
}

function FileSample({ caption, kind }: FileSampleProps) {
  function showFileTone(tone: (typeof FILE_ICON_TONES)[number]) {
    return (
      <FileToneSample
        key={tone.tone}
        caption={tone.caption}
        kind={kind}
        tone={tone.tone}
      />
    )
  }

  return (
    <View style={looks.sample}>
      <Text style={looks.sampleTitle}>{caption}</Text>
      <View style={looks.row}>{FILE_ICON_TONES.map(showFileTone)}</View>
    </View>
  )
}

interface FileSizeSampleProps {
  caption: string
  size: (typeof FILE_ICON_SIZES)[number]['size']
}

function FileSizeSample({ caption, size }: FileSizeSampleProps) {
  return (
    <View style={looks.tone}>
      <FileIcon kind="pdf" size={size} />
      <Text style={looks.caption}>{caption}</Text>
    </View>
  )
}

function showFileSize(size: (typeof FILE_ICON_SIZES)[number]) {
  return (
    <FileSizeSample key={size.size} caption={size.caption} size={size.size} />
  )
}

function showFileSample(sample: (typeof TONE_SAMPLES)[number]) {
  return (
    <FileSample key={sample.kind} caption={sample.caption} kind={sample.kind} />
  )
}

function showFileKind(kind: string) {
  return (
    <View key={kind} style={looks.cell}>
      <FileIcon kind={kind} />
      <Text style={looks.code}>{kind}</Text>
    </View>
  )
}

export function FileIconPreview() {
  return (
    <ScrollView contentContainerStyle={looks.content} style={looks.scroll}>
      {TONE_SAMPLES.map(showFileSample)}
      <View style={looks.row}>{FILE_ICON_SIZES.map(showFileSize)}</View>
      <View style={looks.grid}>{fileIconKinds.map(showFileKind)}</View>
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
  tone: {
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
    width: fileCellWidth,
  },
  code: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})
