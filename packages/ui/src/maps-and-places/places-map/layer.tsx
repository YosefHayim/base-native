import { useMemo, useState } from 'react'
import {
  Animated,
  Image,
  Platform,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import type { Design } from '../design/design'
import {
  prepareStyles,
  useLanguage,
  useStyles,
} from '../design/design-provider'
import type { MapPoint } from './location-picker-points'
import { type MapCamera, type MapSize, projectPoint } from './places-map-camera'
import { PlacesMapGround } from './places-map-ground'
import {
  groupPlaces,
  type PlacesGroup,
  type ProjectedPlace,
  placeMarks,
} from './places-map-groups'
import { PlacesMapPin } from './places-map-pin'
import { listTiles, type MapTiles, type TileOnMap } from './places-map-tiles'
import type { PlacesMapWords } from './places-map-words'
import { DRAWN_MARGIN, type usePlacesMapCamera } from './use-places-map-camera'

interface PlacesMapLayerProps {
  camera: MapCamera
  size: MapSize
  layer: ReturnType<typeof usePlacesMapCamera>['layer']
  projectedPlaces: readonly ProjectedPlace[]
  chosenId: string | null
  tiles: MapTiles | undefined
  myPlace: MapPoint | null
  words: PlacesMapWords
  onGroupPress: (group: PlacesGroup) => void
}

// The ground, the map pictures and the pins. They move together as one picture.
export function PlacesMapLayer({
  camera,
  size,
  layer,
  projectedPlaces,
  chosenId,
  tiles,
  myPlace,
  words,
  onGroupPress,
}: PlacesMapLayerProps) {
  const styles = useStyles(createStyles)
  const { locale } = useLanguage()

  const groupZoom = roundDownToHalf(camera.zoom)
  const groups = useMemo(
    function groupWithChosenApart() {
      return groupAroundChosen(projectedPlaces, groupZoom, chosenId)
    },
    [projectedPlaces, groupZoom, chosenId],
  )

  const mapWindow = { camera, size, margin: DRAWN_MARGIN }
  const marks = placeMarks(groups, mapWindow)
  let myPlaceMarks: typeof marks = []
  let shownTiles: TileOnMap[] = []

  if (myPlace != null) {
    const myGroup = { id: 'my-place', places: [], ...projectPoint(myPlace) }

    myPlaceMarks = placeMarks([myGroup], mapWindow)
  }

  if (tiles != null) {
    shownTiles = listTiles(tiles, { camera, size })
  }

  function describeGroup({ places }: PlacesGroup): string {
    const [firstPlace] = places

    if (places.length == 1 && firstPlace != null) {
      return firstPlace.title
    }

    const shownCount = places.length.toLocaleString(locale)

    return words.placesTogether(places.length, shownCount)
  }

  return (
    <Animated.View
      // A map is never mirrored, in no language.
      dir="ltr"
      pointerEvents="box-none"
      style={[
        styles.layer,
        pickPhoneDirection(),
        {
          transform: [
            { translateX: layer.right },
            { translateY: layer.down },
            { scale: layer.stretch },
          ],
        },
      ]}
    >
      <PlacesMapGround camera={camera} margin={DRAWN_MARGIN} size={size} />

      {shownTiles.map(function showTile({ key, ...tile }) {
        return (
          <MapTile
            headers={tiles?.headers}
            key={key}
            moveKey={`${camera.x} ${camera.y} ${camera.zoom}`}
            tile={tile}
          />
        )
      })}

      {myPlaceMarks.map(function showMyPlace({ key, left, top }) {
        return (
          <Animated.View
            accessibilityLabel={words.youAreHere}
            accessibilityRole="image"
            accessible={true}
            key={key}
            pointerEvents="none"
            style={[
              styles.myPlace,
              { left, top, transform: [{ scale: layer.pinStretch }] },
            ]}
          >
            <View style={styles.myPlaceDot} />
          </Animated.View>
        )
      })}

      {marks.map(function showMark({ key, left, top, group, isInView }) {
        return (
          <PlacesMapPin
            chosen={group.id == chosenId}
            group={group}
            isInView={isInView}
            key={key}
            label={describeGroup(group)}
            left={left}
            onPress={onGroupPress}
            stretch={layer.pinStretch}
            top={top}
          />
        )
      })}
    </Animated.View>
  )
}

interface MapTileProps {
  tile: Omit<TileOnMap, 'key'>
  headers: Record<string, string> | undefined
  // Changes with every move of the map.
  moveKey: string
}

// Without a connection a picture leaves the dots of the ground in its place. It
// tries again after the next move.
function MapTile({ tile, headers, moveKey }: MapTileProps) {
  const [failedAt, setFailedAt] = useState<string | null>(null)

  const { address, ...place } = tile

  function handleError() {
    setFailedAt(moveKey)
  }

  if (failedAt == moveKey) {
    return null
  }

  return (
    <Image
      accessible={false}
      fadeDuration={0}
      onError={handleError}
      source={writeSource(address, headers)}
      style={[tileLooks.tile, place]}
    />
  )
}

function writeSource(uri: string, headers?: Record<string, string>) {
  if (headers == null || Platform.OS == 'web') {
    return { uri }
  }

  return { uri, headers }
}

// The chosen place always has a pin of its own, so it is never lost in a group.
function groupAroundChosen(
  projectedPlaces: readonly ProjectedPlace[],
  zoom: number,
  chosenId: string | null,
): PlacesGroup[] {
  const chosenPlaces = projectedPlaces.filter(function isChosen({ place }) {
    return place.id == chosenId
  })
  const otherPlaces = projectedPlaces.filter(function isOther({ place }) {
    return place.id != chosenId
  })

  return [...groupPlaces(otherPlaces, zoom), ...groupPlaces(chosenPlaces, zoom)]
}

// Groups change at every half zoom, and not with every small move.
function roundDownToHalf(zoom: number): number {
  return Math.floor(zoom * 2) / 2
}

// A phone reads this from the style, a browser from dir.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

const MY_PLACE_SIDE = 18

const tileLooks = StyleSheet.create({
  tile: {
    position: 'absolute',
  },
})

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    layer: {
      ...StyleSheet.absoluteFill,
    },
    myPlace: {
      position: 'absolute',
      width: 0,
      height: 0,
    },
    // A ring and not a pin, so it is never taken for one of the places.
    myPlaceDot: {
      position: 'absolute',
      left: -MY_PLACE_SIDE / 2,
      top: -MY_PLACE_SIDE / 2,
      width: MY_PLACE_SIDE,
      height: MY_PLACE_SIDE,
      borderWidth: 5,
      borderColor: design.primary,
      borderRadius: MY_PLACE_SIDE / 2,
      backgroundColor: design.background,
      outlineWidth: 2,
      outlineStyle: 'solid',
      outlineColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)
