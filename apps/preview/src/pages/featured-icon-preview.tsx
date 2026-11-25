import {
  FeaturedIcon,
  type FeaturedIconSize,
  type FeaturedIconTone,
} from 'base-native/featured-icon'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/featured-icon.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface PlusMarkProps {
  color: string
}

interface SizeTile {
  id: string
  name: string
  api: string
  size: FeaturedIconSize
}

interface ToneTile {
  id: string
  name: string
  api: string
  tone: FeaturedIconTone
  color: string
}

function PlusMark({ color }: PlusMarkProps) {
  const plusLook = [looks.plus, { color }]

  return <Text style={plusLook}>{copy.plusMark}</Text>
}

function showSizeTile(tile: SizeTile) {
  return (
    <SampleCase key={tile.id} api={tile.api} name={tile.name} span="quarter">
      <FeaturedIcon entrance="none" size={tile.size}>
        <PlusMark color={theme.foreground} />
      </FeaturedIcon>
    </SampleCase>
  )
}

function showToneTile(tile: ToneTile) {
  return (
    <SampleCase key={tile.id} api={tile.api} name={tile.name} span="third">
      <FeaturedIcon entrance="none" tone={tile.tone}>
        <PlusMark color={tile.color} />
      </FeaturedIcon>
    </SampleCase>
  )
}

export function FeaturedIconPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_TILES.map(showSizeTile)}
      </SampleGroup>

      <SampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_TILES.map(showToneTile)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  plus: {
    fontSize: theme.titleSize,
  },
})

const SIZE_TILES: readonly SizeTile[] = [
  {
    id: 's',
    name: copy.small,
    api: copy.smallApi,
    size: 's',
  },
  {
    id: 'm',
    name: copy.medium,
    api: copy.mediumApi,
    size: 'm',
  },
  {
    id: 'l',
    name: copy.large,
    api: copy.largeApi,
    size: 'l',
  },
  {
    id: 'xl',
    name: copy.extraLarge,
    api: copy.extraLargeApi,
    size: 'xl',
  },
]

const TONE_TILES: readonly ToneTile[] = [
  {
    id: 'light',
    name: copy.light,
    api: copy.lightApi,
    tone: 'light',
    color: theme.foreground,
  },
  {
    id: 'dark',
    name: copy.dark,
    api: copy.darkApi,
    tone: 'dark',
    color: theme.primaryForeground,
  },
  {
    id: 'outline',
    name: copy.outline,
    api: copy.outlineApi,
    tone: 'outline',
    color: theme.foreground,
  },
]
