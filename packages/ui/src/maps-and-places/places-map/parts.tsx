// How the places map works. How it looks is in places-map.tsx.
import {
  type ComponentRef,
  type ReactNode,
  type Ref,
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
  View,
  type ViewStyle,
} from 'react-native'

import { useLanguage } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { useWheel } from '../media/image-cropper-wheel'
import type { EntrancePreset } from '../motion/entrance'
import type { MapPoint } from './location-picker-points'
import {
  findLeastZoom,
  findPoint,
  fitCamera,
  type MapCamera,
  projectPoint,
} from './places-map-camera'
import {
  canGroupOpen,
  findPlacesInView,
  isPlaceBeside,
  type MapPlace,
  type PlacesGroup,
  projectPlaces,
} from './places-map-groups'
import { useShortHint } from './places-map-hint'
import { isBrowserShortcut, readKeyWay, readZoomKey } from './places-map-keys'
import { PANEL_WIDTH, type ShowAll } from './places-map-list'
import { usePageFinger } from './places-map-page'
import type { MapTiles } from './places-map-tiles'
import { englishPlacesMapWords, type PlacesMapWords } from './places-map-words'
import { usePlacesMapCamera } from './use-places-map-camera'
import { usePlacesMapTouch } from './use-places-map-touch'

export interface MapView extends MapPoint {
  // 0 is the whole world, about 11 a city and 16 a street.
  zoom: number
}

export interface PlacesMapProps {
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

// How much of the map's top the open list may take from the buttons.
interface PlacesMapRoom {
  buttonSide: number
  edge: number
}

// Everything the map knows and does. The file of the map decides where each of
// these lies.
export function usePlacesMap(
  {
    places,
    value,
    defaultValue = null,
    onValueChange,
    defaultView,
    onViewChange,
    tiles,
    largestZoom = pickLargestZoom(tiles),
    onFindMyPlace,
    onLiftedChange,
    words: passedWords,
  }: PlacesMapProps,
  { buttonSide, edge }: PlacesMapRoom,
) {
  const { locale } = useLanguage()
  const words = useWords('placesMap', englishPlacesMapWords, passedWords)
  const [chosenId, changeChosenId] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [startView] = useState(defaultView)
  const [list, setList] = useState<'closed' | 'view' | readonly MapPlace[]>(
    'closed',
  )
  const [myPlace, setMyPlace] = useState<MyPlace>('unknown')
  const [news, setNews] = useState('')

  const mapRef = useRef<ComponentRef<typeof View>>(null)
  const listButtonRef = useRef<ComponentRef<typeof View>>(null)
  const isInUse = useRef(false)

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

    changeChosenId(nextId)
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
    listButtonRef.current?.focus()
  }

  // The row that had the focus goes away with the list.
  function handleListChoose(place: MapPlace) {
    choosePlace(place)
    listButtonRef.current?.focus()
  }

  function handleCardClose() {
    choose(null)
    listButtonRef.current?.focus()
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
    list == 'closed' || size.width > PANEL_WIDTH + buttonSide + edge * 3
  let listTitle = viewTitle
  let showAll: ShowAll | undefined

  if (places.length > 0) {
    showAll = { label: words.showAllPlaces, onPress: handleShowAll }
  }

  if (list != 'view') {
    const shownCount = listedPlaces.length.toLocaleString(locale)

    listTitle = words.placesTogether(listedPlaces.length, shownCount)
  }

  return {
    words,
    mapRef,
    listButtonRef,
    stageHandlers: {
      onLayout: handleLayout,
      onPointerLeave: handlePointerLeave,
      ...touch.answers,
    },
    handleKeyDown,
    isMeasured: size.width > 0,
    layer: {
      camera: view.camera,
      chosenId: chosenPlace?.id ?? null,
      layer: view.layer,
      myPlace: readPoint(myPlace),
      onGroupPress: handleGroupPress,
      projectedPlaces,
      size,
      tiles,
      words,
    },
    showsFingerHint: fingerHint.isShown,
    isListOpen: list != 'closed',
    handleListPress,
    viewTitle,
    isMyPlaceMissing: myPlace == 'missing',
    areButtonsFree,
    buttons: {
      canZoomIn: view.camera.zoom < largestZoom,
      canZoomOut: view.camera.zoom > findLeastZoom(size),
      isFindingMyPlace: myPlace == 'looking',
      onFindMyPlace: onFindMyPlace && handleFindMyPlace,
      onZoom: handleZoom,
      words,
    },
    chosenId,
    chosenPlace,
    handleListChoose,
    handleListClose,
    handleCardClose,
    listedPlaces,
    showAll,
    listTitle,
    news,
  }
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

interface MapKeyTargetProps {
  label: string
  style: StyleProp<ViewStyle>
  onKeyDown: (event: KeyDownEvent) => void
}

// What the keyboard reaches: the arrows move the map, plus and minus zoom it.
export function MapKeyTarget({ label, style, onKeyDown }: MapKeyTargetProps) {
  return (
    <View
      accessibilityLabel={label}
      accessible={true}
      onKeyDown={onKeyDown}
      role="application"
      style={style}
      tabIndex={0}
    />
  )
}

interface MapListButtonProps {
  isOpen: boolean
  onPress: () => void
  buttonRef: Ref<ComponentRef<typeof View>>
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  children: ReactNode
}

export function MapListButton({
  isOpen,
  onPress,
  buttonRef,
  style,
  pressedStyle,
  children,
}: MapListButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={isOpen}
      onPress={onPress}
      ref={buttonRef}
      style={function pickStyle({ pressed }) {
        return [style, pressed && pressedStyle]
      }}
    >
      {children}
    </Pressable>
  )
}
