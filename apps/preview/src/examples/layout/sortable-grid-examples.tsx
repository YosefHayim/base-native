import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { Icon, type IconName } from 'touchmade/icon'
import { SortableGrid, type SortableGridItem } from 'touchmade/sortable-grid'

import copy from '@/copy/sortable-grid.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { CABIN_PHOTOS, drawCabinPhoto } from './sortable-grid-photos'

export function SortableGridExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.photosNote} title={copy.photosTitle}>
        <ExampleCase api={copy.badgeApi} name={copy.badgeName} span="half">
          <SortableGrid
            columns={4}
            cover="badge"
            defaultItems={EIGHT_PHOTOS}
            label={copy.sampleLabel}
            renderItem={drawCabinPhoto}
          />
        </ExampleCase>

        <ExampleCase api={copy.fixedApi} name={copy.fixedName} span="half">
          <SortableGrid
            columns={4}
            defaultItems={FIXED_COVER}
            label={copy.sampleLabel}
            renderItem={drawCabinPhoto}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.tilesNote} title={copy.tilesTitle}>
        <ExampleCase api={copy.tilesApi} name={copy.tilesName} span="half">
          <HomeTiles />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

interface HomeTile extends SortableGridItem {
  icon: IconName
  isOn: boolean
}

const HOME_ICONS: Record<string, IconName> = {
  lamp: 'sun',
  door: 'lock',
  music: 'music',
  heating: 'flame',
}

const FIRST_TILES: readonly HomeTile[] = copy.homeTiles.map(function createTile(
  { id, label },
  index,
) {
  return { id, label, icon: HOME_ICONS[id] ?? 'home', isOn: index % 3 == 0 }
})

function HomeTiles() {
  const [tiles, setTiles] = useState(FIRST_TILES)

  function switchTile(pressedTile: HomeTile) {
    setTiles(
      tiles.map(function switchPressed(tile) {
        if (tile.id == pressedTile.id) {
          return { ...tile, isOn: tile.isOn == false }
        }

        return tile
      }),
    )
  }

  return (
    <SortableGrid
      columns={2}
      cover="none"
      items={tiles}
      label={copy.tilesLabel}
      onItemPress={switchTile}
      onItemsChange={setTiles}
      ratio={1.5}
      renderItem={drawHomeTile}
    />
  )
}

function drawHomeTile(tile: HomeTile) {
  return <HomeTileFace {...tile} />
}

function HomeTileFace({ icon, label, isOn }: HomeTile) {
  const design = useDesign()
  let plate = design.secondary
  let ink = design.foreground
  let state = copy.off

  if (isOn) {
    plate = design.primary
    ink = design.primaryForeground
    state = copy.on
  }

  return (
    <View style={[styles.tile, { backgroundColor: plate }]}>
      <Icon color={ink} height={22} name={icon} width={22} />
      <View>
        <Text numberOfLines={1} style={[styles.name, { color: ink }]}>
          {label}
        </Text>
        <Text style={[styles.state, { color: ink }]}>{state}</Text>
      </View>
    </View>
  )
}

const EIGHT_PHOTOS = CABIN_PHOTOS.slice(0, 8)

const FIXED_COVER = CABIN_PHOTOS.slice(1, 10).map(
  function fixFirst(photo, index) {
    return { ...photo, disabled: index == 0 }
  },
)

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 14,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  state: {
    fontSize: 13,
    lineHeight: 18,
    opacity: 0.7,
  },
})
