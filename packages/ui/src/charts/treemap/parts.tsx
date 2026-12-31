import { type ComponentRef, type ReactNode, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useGlide } from '../../hooks/use-glide'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import {
  type AreaBox,
  describeOpenView,
  findOpenParts,
  fitName,
  hasPartsInside,
  listDrawnTiles,
  mixViews,
  PHONE_MAP_WIDTH,
  type PlacedPart,
  placeParts,
  readPartAmount,
  type TreemapPart,
  writeTilePath,
} from './areas'
import { englishWords, type TreemapWords } from './words'

export interface TreemapProps {
  // The name of the whole, such as "Spending in March".
  label: string
  parts: readonly TreemapPart[]
  // The names on the way to the open level. An empty list shows everything.
  path?: readonly string[]
  defaultPath?: readonly string[]
  onPathChange?: (nextPath: string[]) => void
  formatValue?: (amount: number) => string
  words?: Partial<TreemapWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function useTreemap(settings: TreemapProps, mapHeight: number) {
  const {
    label,
    parts,
    path,
    defaultPath = [],
    onPathChange,
    formatValue = String,
  } = settings
  const words = useWords('treemap', englishWords, settings.words)
  const isRightToLeft = useRightToLeft()
  const heading = useRef<ComponentRef<typeof View>>(null)
  const [width, setWidth] = useState(0)
  const [currentPath, setCurrentPath] = useOwnValue(
    path,
    defaultPath,
    onPathChange,
  )
  const [chosenName, setChosenName] = useState<string | null>(null)

  const openParts = findOpenParts(parts, currentPath)
  const openPart = openParts.at(-1)
  const levelParts = openPart?.parts ?? parts
  const isMeasured = width > 0
  const room = { left: 0, top: 0, width, height: mapHeight }

  // Before the width is known the map is drawn as on a phone and stretched to its
  // place, so nothing has to appear or push the page down later.
  if (isMeasured == false) {
    room.width = PHONE_MAP_WIDTH
  }

  const placedParts = placeParts(levelParts, room)

  const targetView = describeOpenView(parts, openParts, room)
  const view = useGlide({
    start: targetView,
    target: targetView,
    mix: mixViews,
    ready: isMeasured,
  })
  let shownView = view

  // Another width is no way to travel.
  if (view.depth == targetView.depth) {
    shownView = targetView
  }

  const wholeAmount = readPartAmount({ name: label, parts: levelParts })
  const chosenPart = placedParts.find(function isChosen({ part }) {
    return part.name == chosenName
  })

  function changePath(nextParts: readonly TreemapPart[]) {
    const nextPath = nextParts.map(function readName({ name }) {
      return name
    })

    setChosenName(null)
    setCurrentPath(nextPath)

    // The button that was pressed is gone, so the keyboard goes on from here.
    if (Platform.OS == 'web') {
      heading.current?.focus()
    }
  }

  function pressPart(part: TreemapPart) {
    if (hasPartsInside(part)) {
      changePath([...openParts, part])
      return
    }

    setChosenName(part.name)
  }

  function goBack() {
    changePath(openParts.slice(0, -1))
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const smallParts = placedParts.filter(function hasNoName(placedPart) {
    return (
      readNameFit(placedPart, formatValue) == 'none' && placedPart.amount > 0
    )
  })
  const openName = openPart?.name ?? label
  let headingName = openName
  let headingAmount = formatValue(wholeAmount)

  if (chosenPart != null) {
    headingName = chosenPart.part.name
    headingAmount = `${formatValue(chosenPart.amount)}, ${writeShare(chosenPart.share)}`
  }

  let openedWords = ''

  if (openPart != null) {
    openedWords = `${openPart.name}, ${formatValue(readPartAmount(openPart))}`
  }

  const map = {
    parts,
    words,
    formatValue,
    isRightToLeft,
    room,
    view: shownView,
    isMoving: shownView != targetView,
    placedParts,
    smallParts,
    openName,
    openedWords,
    headingName,
    headingAmount,
    isOpened: openParts.length > 0,
    backName: openParts.at(-2)?.name ?? label,
    chosenName,
    setChosenName,
    pressPart,
    goBack,
    measureWidth,
  }

  // The ref stands beside the rest, which is read while drawing.
  return { heading, map }
}

export type TreemapState = ReturnType<typeof useTreemap>['map']

export function readNameFit(
  { part, amount, box }: PlacedPart,
  formatValue: (amount: number) => string,
) {
  return fitName({ name: part.name, amount: formatValue(amount), box })
}

export function writeShare(share: number): string {
  const percent = share * 100

  if (percent < 1) {
    return `${percent.toFixed(1)}%`
  }

  return `${Math.round(percent)}%`
}

export function listTiles(
  map: TreemapState,
  accent: string,
): ReturnType<typeof listDrawnTiles> {
  return listDrawnTiles({
    parts: map.parts,
    room: map.room,
    view: map.view,
    accent,
  })
}

// The coloured areas, also of the parts inside, which show as fine lines.
export function TreemapTiles({
  map,
  tiles,
  mirroredStyle,
  lineColor,
  lineStrength,
  pickStrength,
}: {
  map: TreemapState
  tiles: ReturnType<typeof listDrawnTiles>
  mirroredStyle: StyleProp<ViewStyle>
  lineColor: string
  lineStrength: number
  pickStrength: (color: string, isChosen: boolean) => number
}) {
  const room: AreaBox = map.room

  return (
    <View aria-hidden={true} style={map.isRightToLeft && mirroredStyle}>
      <Svg
        height={room.height}
        preserveAspectRatio="none"
        viewBox={`0 0 ${room.width} ${room.height}`}
        width="100%"
      >
        {tiles.map(function drawTile(tile) {
          const isChosen =
            tile.depthBelowView == 1 && tile.name == map.chosenName
          const isInside = tile.depthBelowView > 1

          return (
            <Path
              d={writeTilePath(tile.box)}
              fill={tile.color}
              fillOpacity={tile.strength * pickStrength(tile.color, isChosen)}
              key={tile.path.join(' / ')}
              stroke={lineColor}
              strokeOpacity={Number(isInside) * lineStrength}
              strokeWidth={1}
            />
          )
        })}
      </Svg>
    </View>
  )
}

// The button that lies over one area.
export function TreemapPartPress({
  map,
  placedPart,
  style,
  movingStyle,
  children,
}: {
  map: TreemapState
  placedPart: PlacedPart
  style: StyleProp<ViewStyle>
  movingStyle: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const { part, box } = placedPart
  const roomWidth = map.room.width

  function handlePress() {
    map.pressPart(part)
  }

  function handleHover() {
    map.setChosenName(part.name)
  }

  function handleLeave() {
    map.setChosenName(null)
  }

  return (
    <Pressable
      accessibilityLabel={writeSpokenPart(
        placedPart,
        map.formatValue,
        map.words,
      )}
      disabled={map.isMoving}
      onHoverIn={handleHover}
      onHoverOut={handleLeave}
      onPress={handlePress}
      role="button"
      style={[
        style,
        {
          start: `${(box.left / roomWidth) * 100}%`,
          top: box.top,
          width: `${(box.width / roomWidth) * 100}%`,
          height: box.height,
        },
        map.isMoving && movingStyle,
      ]}
    >
      {children}
    </Pressable>
  )
}

function writeSpokenPart(
  { part, amount, share }: PlacedPart,
  formatValue: (amount: number) => string,
  words: TreemapWords,
): string {
  const spokenWords = [part.name, formatValue(amount), writeShare(share)]

  if (hasPartsInside(part)) {
    spokenWords.push(words.partsInside(part.parts?.length ?? 0))
  }

  return spokenWords.join(', ')
}
