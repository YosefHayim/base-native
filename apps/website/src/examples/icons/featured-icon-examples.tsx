import { design } from 'touchmade/design'
import {
  FeaturedIcon,
  type FeaturedIconSize,
  type FeaturedIconVariant,
} from 'touchmade/featured-icon'
import { PlusMark } from 'touchmade/marks'

import copy from '@/copy/featured-icon.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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
  tone: FeaturedIconVariant
  color: string
}

function showSizeTile(tile: SizeTile) {
  return (
    <ExampleCase key={tile.id} api={tile.api} name={tile.name} span="quarter">
      <FeaturedIcon entrance="none" size={tile.size}>
        <PlusMark color={design.foreground} />
      </FeaturedIcon>
    </ExampleCase>
  )
}

function showToneTile(tile: ToneTile) {
  return (
    <ExampleCase key={tile.id} api={tile.api} name={tile.name} span="third">
      <FeaturedIcon entrance="none" variant={tile.tone}>
        <PlusMark color={tile.color} />
      </FeaturedIcon>
    </ExampleCase>
  )
}

export function FeaturedIconExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_TILES.map(showSizeTile)}
      </ExampleGroup>

      <ExampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_TILES.map(showToneTile)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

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

const TONE_TILES: readonly ToneTile[] = [
  {
    id: 'light',
    name: copy.light,
    api: copy.lightApi,
    tone: 'light',
    color: design.foreground,
  },
  {
    id: 'dark',
    name: copy.dark,
    api: copy.darkApi,
    tone: 'dark',
    color: design.primaryForeground,
  },
  {
    id: 'outline',
    name: copy.outline,
    api: copy.outlineApi,
    tone: 'outline',
    color: design.foreground,
  },
]
