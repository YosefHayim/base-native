import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  type KeyDownEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLanguage, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { scrollsUpAndDown } from '../device/web-touches'
import { useWords } from '../hooks/use-words'
import { useWheel } from '../media/image-cropper-wheel'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import type { MapPoint } from './location-picker-points'
import { PlacesMapButtons } from './places-map-buttons'
import {
  findLeastZoom,
  findPoint,
  fitCamera,
  type MapCamera,
  projectPoint,
} from './places-map-camera'
import { PlacesMapCard } from './places-map-card'
import { PlacesMapCredit } from './places-map-credit'
import {
  canGroupOpen,
  findPlacesInView,
  isPlaceBeside,
  type MapPlace,
  type PlacesGroup,
  projectPlaces,
} from './places-map-groups'
import { PlacesMapHint, useShortHint } from './places-map-hint'
import { isBrowserShortcut, readKeyWay, readZoomKey } from './places-map-keys'
import { PlacesMapLayer } from './places-map-layer'
import { PANEL_WIDTH, PlacesMapList, type ShowAll } from './places-map-list'
import { usePageFinger } from './places-map-page'
import type { MapTiles } from './places-map-tiles'
import { englishPlacesMapWords, type PlacesMapWords } from './places-map-words'
import { usePlacesMapCamera } from './use-places-map-camera'
import { usePlacesMapTouch } from './use-places-map-touch'

export type { MapPoint } from './location-picker-points'
export type { MapPlace } from './places-map-groups'
export type { MapTiles } from './places-map-tiles'

export interface MapView extends MapPoint {
  // 0 is the whole world, about 11 a city and 16 a street.
  zoom: number
}

interface PlacesMapProps {
  places: readonly MapPlace[]
  // The id of the chosen place.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  // Without it the map starts with all places in view.
  defaultView?: MapView
  onViewChange?: (view: MapView) => void
  // Without them the map draws its own ground, which needs no connection.
  tiles?: MapTiles
  largestZoom?: number
  // Your app asks for the permission in here. Without it there is no button, and
  // the map never asks by itself. Null means that it isn't known.
  onFindMyPlace?: () => Promise<MapPoint | null>
  // More about the chosen place, under its title.
  renderPlace?: (place: MapPlace) => ReactNode
  // On an iPhone, turn off scrollEnabled of the page around the map while it is
  // true.
  onLiftedChange?: (lifted: boolean) => void
  words?: SomeWords<PlacesMapWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

type MyPlace = 'unknown' | 'looking' | 'missing' | MapPoint

export function PlacesMap({
  places,
  value,
  defaultValue = null,
  onValueChange,
  defaultView,
  onViewChange,
  tiles,
  largestZoom = pickLargestZoom(tiles),
  onFindMyPlace,
  renderPlace,
  onLiftedChange,
  words: ownWords,
  style,
  entrance,
}: PlacesMapProps) {
  const looks = useLooks(describeLooks)
  const { locale } = useLanguage()
  const words = useWords('placesMap', englishPlacesMapWords, ownWords)
  const [storedValue, setStoredValue] = useState(defaultValue)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [startView] = useState(defaultView)
  const [list, setList] = useState<'closed' | 'view' | readonly MapPlace[]>(
    'closed',
  )
  const [myPlace, setMyPlace] = useState<MyPlace>('unknown')
  const [news, setNews] = useState('')

  const mapRef = useRef<ComponentRef<typeof View>>(null)
  const listButton = useRef<ComponentRef<typeof View>>(null)
  const isInUse = useRef(false)

  let chosenId = storedValue

  // Null is an answer too: the app wants no place chosen.
  if (value !== undefined) {
    chosenId = value
  }

  const shownId = useRef(chosenId)

  const projectedPlaces = useMemo(
    function project() {
      return projectPlaces(places)
    },
    [places],
  )
  const closestStart = Math.min(largestZoom, CLOSEST_START)
  const home = useMemo(
    function findHome(): MapCamera {
      if (startView != null) {
        return { ...projectPoint(startView), zoom: startView.zoom }
      }

      return fitCamera(projectedPlaces, { size, largestZoom: closestStart })
    },
    [projectedPlaces, size, closestStart, startView],
  )

  const view = usePlacesMapCamera({
    home,
    size,
    largestZoom,
    onSettle: handleSettle,
  })
  const fingerHint = useShortHint()
  const isPageFinger = usePageFinger(mapRef)
  const touch = usePlacesMapTouch({
    ...view,
    mapRef,
    size,
    isPageFinger,
    onTap: handleTap,
    onPageFinger: fingerHint.show,
    onLiftedChange,
  })

  const placesInView = findPlacesInView(projectedPlaces, view.camera, size)
  const viewTitle = describePlacesInView(placesInView.length)
  const chosenPlace = places.find(function isChosen(place) {
    return place.id == chosenId
  })

  function glideToPlace(place: MapPlace) {
    const point = projectPoint(place)

    // The card covers the lower part of the map.
    if (isPlaceBeside(point, view.camera, size)) {
      view.glideTo({ ...point, zoom: view.camera.zoom })
    }
  }

  const bringIntoView = useEffectEvent(function bringIntoView() {
    if (chosenPlace != null) {
      glideToPlace(chosenPlace)
    }
  })

  // The app can choose a place too, anywhere in the world.
  useEffect(
    function followChoice() {
      if (chosenId != shownId.current) {
        shownId.current = chosenId
        bringIntoView()
      }
    },
    [chosenId],
  )

  // The wheel scrolls the page until the map was pressed once. A pinch on a
  // trackpad always means the map.
  useWheel(mapRef, function zoomWithWheel({ growth, stageX, stageY, isPinch }) {
    if (isPinch == false && isInUse.current == false) {
      return false
    }

    const spot = {
      right: stageX - size.width / 2,
      down: stageY - size.height / 2,
    }

    view.followWheel(Math.log2(growth), spot)

    return true
  })

  function describePlacesInView(count: number): string {
    if (count == 0) {
      return words.noPlacesInView
    }

    return words.placesInView(count, count.toLocaleString(locale))
  }

  function handleLayout(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setSize({ width, height })
  }

  function handleSettle(camera: MapCamera) {
    const nextPlaces = findPlacesInView(projectedPlaces, camera, size)

    forgetProblem()
    setNews(describePlacesInView(nextPlaces.length))
    onViewChange?.({ ...findPoint(camera), zoom: camera.zoom })
  }

  // The message has done its work once somebody goes on.
  function forgetProblem() {
    if (myPlace == 'missing') {
      setMyPlace('unknown')
    }
  }

  function choose(place: MapPlace | null) {
    const nextId = place?.id ?? null

    forgetProblem()

    if (nextId == chosenId) {
      return
    }

    setStoredValue(nextId)
    onValueChange?.(nextId)
  }

  function choosePlace(place: MapPlace) {
    setList('closed')
    choose(place)
    setNews(place.title)
    glideToPlace(place)
  }

  function handleTap() {
    isInUse.current = true
    choose(null)
  }

  function handleGroupPress(group: PlacesGroup) {
    if (touch.wasJustDragged.current) {
      return
    }

    const [firstPlace] = group.places

    isInUse.current = true

    if (group.places.length == 1 && firstPlace != null) {
      choosePlace(firstPlace)
      return
    }

    if (canGroupOpen(group, largestZoom)) {
      const groupPoints = projectPlaces(group.places)

      view.glideTo(fitCamera(groupPoints, { size, largestZoom }))
      return
    }

    choose(null)
    setList(group.places)
  }

  function handleListPress() {
    if (list == 'closed') {
      choose(null)
      setList('view')
      return
    }

    setList('closed')
  }

  function handleListClose() {
    setList('closed')
    listButton.current?.focus()
  }

  // The row that had the focus goes away with the list.
  function handleListChoose(place: MapPlace) {
    choosePlace(place)
    listButton.current?.focus()
  }

  function handleCardClose() {
    choose(null)
    listButton.current?.focus()
  }

  function handleShowAll() {
    handleListClose()
    view.glideTo(
      fitCamera(projectedPlaces, { size, largestZoom: closestStart }),
    )
  }

  function handleZoom(steps: number) {
    view.zoomBy(steps)
  }

  async function handleFindMyPlace() {
    setMyPlace('looking')
    setNews('')

    const foundPlace = await askForMyPlace(onFindMyPlace)

    if (foundPlace == null) {
      setMyPlace('missing')
      setNews(words.myPlaceFailed)
      return
    }

    setMyPlace(foundPlace)
    view.glideTo({
      ...projectPoint(foundPlace),
      zoom: Math.max(view.hold().zoom, Math.min(MY_PLACE_ZOOM, largestZoom)),
    })
  }

  // A map is never mirrored, so the arrows mean the same in every language.
  function handleKeyDown(event: KeyDownEvent) {
    const { key, shiftKey } = event.nativeEvent

    if (isBrowserShortcut(event.nativeEvent)) {
      return
    }

    const steps = readZoomKey(key)
    const way = readKeyWay(key, shiftKey)

    if (steps != 0) {
      view.zoomBy(steps)
    }

    if (way != null) {
      // The arrows would also scroll the page.
      event.preventDefault()
      view.glideBy(way)
    }
  }

  function handlePointerLeave() {
    isInUse.current = false
  }

  function readListedPlaces(): readonly MapPlace[] {
    if (list == 'view' || list == 'closed') {
      return placesInView
    }

    return list
  }

  const listedPlaces = readListedPlaces()

  // On a phone the open list reaches up to the buttons.
  const areButtonsFree =
    list == 'closed' || size.width > PANEL_WIDTH + TOUCH_SIDE + EDGE * 3
  let listTitle = viewTitle
  let showAll: ShowAll | undefined

  if (places.length > 0) {
    showAll = { label: words.showAllPlaces, onPress: handleShowAll }
  }

  if (list != 'view') {
    const shownCount = listedPlaces.length.toLocaleString(locale)

    listTitle = words.placesTogether(listedPlaces.length, shownCount)
  }

  return (
    <Entrance preset={entrance} style={[looks.outside, style]}>
      <View
        onLayout={handleLayout}
        onPointerLeave={handlePointerLeave}
        ref={mapRef}
        style={[looks.map, scrollsUpAndDown]}
        {...touch.answers}
      >
        <View
          accessibilityLabel={words.map}
          accessible={true}
          onKeyDown={handleKeyDown}
          role="application"
          style={looks.keyTarget}
          tabIndex={0}
        />

        {size.width > 0 && (
          <PlacesMapLayer
            camera={view.camera}
            chosenId={chosenPlace?.id ?? null}
            layer={view.layer}
            myPlace={readPoint(myPlace)}
            onGroupPress={handleGroupPress}
            projectedPlaces={projectedPlaces}
            size={size}
            tiles={tiles}
            words={words}
          />
        )}
      </View>

      {fingerHint.isShown && <PlacesMapHint words={words.useTwoFingers} />}

      <View pointerEvents="box-none" style={looks.top}>
        <View pointerEvents="box-none" style={looks.topStart}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: list != 'closed' }}
            onPress={handleListPress}
            ref={listButton}
            style={function pickStyle({ pressed }) {
              return [looks.listButton, pressed && looks.pressed]
            }}
          >
            <Text style={looks.listWords}>{viewTitle}</Text>
          </Pressable>

          {myPlace == 'missing' && (
            <View style={looks.problem}>
              <Text style={looks.problemWords}>{words.myPlaceFailed}</Text>
            </View>
          )}
        </View>

        {areButtonsFree && (
          <PlacesMapButtons
            canZoomIn={view.camera.zoom < largestZoom}
            canZoomOut={view.camera.zoom > findLeastZoom(size)}
            isFindingMyPlace={myPlace == 'looking'}
            onFindMyPlace={onFindMyPlace && handleFindMyPlace}
            onZoom={handleZoom}
            words={words}
          />
        )}
      </View>

      <View pointerEvents="box-none" style={looks.bottom}>
        {tiles != null && <PlacesMapCredit tiles={tiles} />}

        {list != 'closed' && (
          <PlacesMapList
            chosenId={chosenId}
            closeLabel={words.close}
            onChoose={handleListChoose}
            onClose={handleListClose}
            places={listedPlaces}
            showAll={showAll}
            showMoreLabel={words.showMore}
            title={listTitle}
          />
        )}

        {list == 'closed' && chosenPlace != null && (
          <PlacesMapCard
            closeLabel={words.close}
            onClose={handleCardClose}
            place={chosenPlace}
          >
            {renderPlace?.(chosenPlace)}
          </PlacesMapCard>
        )}
      </View>

      <Announcement words={news} />
    </Entrance>
  )
}

async function askForMyPlace(
  onFindMyPlace: PlacesMapProps['onFindMyPlace'],
): Promise<MapPoint | null> {
  try {
    return (await onFindMyPlace?.()) ?? null
  } catch {
    return null
  }
}

function readPoint(myPlace: MyPlace): MapPoint | null {
  if (typeof myPlace == 'string') {
    return null
  }

  return myPlace
}

// The own ground knows no streets, so closer than this it would be empty.
function pickLargestZoom(tiles: MapTiles | undefined): number {
  if (tiles == null) {
    return LARGEST_ZOOM_WITHOUT_TILES
  }

  return tiles.largestZoom ?? LARGEST_ZOOM_WITH_TILES
}

const LARGEST_ZOOM_WITHOUT_TILES = 9
const LARGEST_ZOOM_WITH_TILES = 19

// One place alone starts with its surroundings, not from as close as it goes.
const CLOSEST_START = 14
const MY_PLACE_ZOOM = 12

const DEFAULT_HEIGHT = 440
const EDGE = 10
const TOUCH_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    outside: {
      width: '100%',
      height: DEFAULT_HEIGHT,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    map: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      userSelect: 'none',
    },
    keyTarget: {
      ...StyleSheet.absoluteFill,
      zIndex: 1,
      pointerEvents: 'none',
      borderRadius: design.radiusExtraLarge,
      outlineOffset: -4,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: EDGE,
      padding: EDGE,
    },
    topStart: {
      flexShrink: 1,
      alignItems: 'flex-start',
      gap: 6,
    },
    listButton: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    pressed: {
      backgroundColor: design.accent,
    },
    listWords: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      fontVariant: ['tabular-nums'],
    },
    problem: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    problemWords: {
      color: design.destructiveInk,
      fontSize: 13,
      fontWeight: '500',
    },
    // From here down it is free for the credit, the list and the card.
    bottom: {
      position: 'absolute',
      top: TOUCH_SIDE + EDGE * 2,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'flex-start',
      justifyContent: 'flex-end',
      gap: 6,
      padding: EDGE,
    },
  })

  return looks
}

prepareLooks(describeLooks)
