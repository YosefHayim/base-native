import {
  FileIcon,
  type FileIconSize,
  type FileIconVariant,
  listFileIconKinds,
} from 'base-native/file-icon'

import { StyleSheet, View } from 'react-native'
import copy from '@/copy/file-icon.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const fileIconKinds = listFileIconKinds()

interface ToneTile {
  id: string
  name: string
  api: string
  kind: string
  tone: FileIconVariant
}

interface SizeTile {
  id: string
  name: string
  api: string
  size: FileIconSize
}

function showToneTile(tile: ToneTile) {
  return (
    <SampleCase key={tile.id} api={tile.api} name={tile.name} span="third">
      <FileIcon entrance="none" kind={tile.kind} variant={tile.tone} />
    </SampleCase>
  )
}

function showSizeTile(tile: SizeTile) {
  return (
    <SampleCase key={tile.id} api={tile.api} name={tile.name} span="quarter">
      <FileIcon entrance="none" kind="pdf" size={tile.size} />
    </SampleCase>
  )
}

function showKindIcon(kind: string) {
  return <FileIcon entrance="none" key={kind} kind={kind} />
}

export function FileIconPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_TILES.map(showToneTile)}
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_TILES.map(showSizeTile)}
      </SampleGroup>

      <SampleGroup note={copy.kindsNote} title={copy.kindsTitle}>
        <SampleCase api={copy.kindsApi} name={copy.kindsName} span="full">
          <View style={looks.kinds}>{fileIconKinds.map(showKindIcon)}</View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const kindGap = 8

const looks = StyleSheet.create({
  kinds: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: kindGap,
    width: '100%',
  },
})

const TONE_TILES: readonly ToneTile[] = [
  {
    id: 'pdf-default',
    name: copy.pdfDefaultName,
    api: copy.pdfDefaultApi,
    kind: 'pdf',
    tone: 'default',
  },
  {
    id: 'pdf-gray',
    name: copy.pdfGrayName,
    api: copy.pdfGrayApi,
    kind: 'pdf',
    tone: 'gray',
  },
  {
    id: 'pdf-solid',
    name: copy.pdfSolidName,
    api: copy.pdfSolidApi,
    kind: 'pdf',
    tone: 'solid',
  },
  {
    id: 'mp4-default',
    name: copy.mp4DefaultName,
    api: copy.mp4DefaultApi,
    kind: 'mp4',
    tone: 'default',
  },
  {
    id: 'mp4-gray',
    name: copy.mp4GrayName,
    api: copy.mp4GrayApi,
    kind: 'mp4',
    tone: 'gray',
  },
  {
    id: 'mp4-solid',
    name: copy.mp4SolidName,
    api: copy.mp4SolidApi,
    kind: 'mp4',
    tone: 'solid',
  },
  {
    id: 'mp3-default',
    name: copy.mp3DefaultName,
    api: copy.mp3DefaultApi,
    kind: 'mp3',
    tone: 'default',
  },
  {
    id: 'mp3-gray',
    name: copy.mp3GrayName,
    api: copy.mp3GrayApi,
    kind: 'mp3',
    tone: 'gray',
  },
  {
    id: 'mp3-solid',
    name: copy.mp3SolidName,
    api: copy.mp3SolidApi,
    kind: 'mp3',
    tone: 'solid',
  },
]

const SIZE_TILES: readonly SizeTile[] = [
  {
    id: 's',
    name: copy.small,
    api: copy.smallApi,
    size: 'sm',
  },
  {
    id: 'm',
    name: copy.medium,
    api: copy.mediumApi,
    size: 'md',
  },
  {
    id: 'l',
    name: copy.large,
    api: copy.largeApi,
    size: 'lg',
  },
  {
    id: 'xl',
    name: copy.extraLarge,
    api: copy.extraLargeApi,
    size: 'xl',
  },
]
