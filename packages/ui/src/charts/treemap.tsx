import { type ComponentRef, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SharedWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useGlide } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type AreaBox,
  describeOpenView,
  findOpenParts,
  fitName,
  hasPartsInside,
  listDrawnTiles,
  mixViews,
  NAME_PADDING,
  PHONE_MAP_WIDTH,
  type PlacedPart,
  placeParts,
  readPartAmount,
  type TreemapPart,
  type TreemapView,
  writeTilePath,
} from './treemap-areas'

export type { TreemapPart } from './treemap-areas'

export interface TreemapWords extends Pick<SharedWords, 'back'> {
  tooSmall: string
  empty: string
  // Only heard, with a screen reader.
  partsInside: (count: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    treemap: TreemapWords
  }
}

interface TreemapProps {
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

interface MapProps {
  parts: readonly TreemapPart[]
  placedParts: readonly PlacedPart[]
  view: TreemapView
  room: AreaBox
  chosenName: string | null
  isMoving: boolean
  words: TreemapWords
  formatValue: (amount: number) => string
  onChoose: (name: string | null) => void
  onPartPress: (part: TreemapPart) => void
}

interface PartButtonProps
  extends Pick<
    MapProps,
    'words' | 'formatValue' | 'onChoose' | 'onPartPress' | 'isMoving'
  > {
  placedPart: PlacedPart
  roomWidth: number
  color: string
  isChosen: boolean
}

type SmallPartProps = Pick<
  PartButtonProps,
  'placedPart' | 'formatValue' | 'onPartPress'
>

const MAP_HEIGHT = 264
const COLOR_STRENGTH = 0.3
const CHOSEN_COLOR_STRENGTH = 0.52
const ACCENT_STRENGTH = 0.1
const CHOSEN_ACCENT_STRENGTH = 0.22

const englishWords = {
  tooSmall: 'Too small for a name',
  empty: 'Nothing to show yet',
  // Only heard, with a screen reader.
  partsInside(count: number) {
    return `${count} parts inside`
  },
}

export function Treemap({
  label,
  parts,
  path,
  defaultPath = [],
  onPathChange,
  formatValue = String,
  words,
  style,
  entrance,
}: TreemapProps) {
  const styles = useStyles(createStyles)
  const shownWords = useWords('treemap', englishWords, words)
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
  const room = { left: 0, top: 0, width, height: MAP_HEIGHT }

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
  const partButtons = {
    formatValue,
    isMoving: shownView != targetView,
    onChoose: setChosenName,
    onPartPress: pressPart,
    words: shownWords,
  }
  let headingName = openName
  let headingAmount = formatValue(wholeAmount)

  if (chosenPart != null) {
    headingName = chosenPart.part.name
    headingAmount = `${formatValue(chosenPart.amount)}, ${writeShare(chosenPart.share)}`
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <View style={styles.header}>
        <View ref={heading} style={styles.heading} tabIndex={-1}>
          <Text numberOfLines={1} style={styles.headingName}>
            {headingName}
          </Text>
          <Text numberOfLines={1} style={styles.headingAmount}>
            {headingAmount}
          </Text>
        </View>

        {openParts.length > 0 && (
          <BackButton
            label={shownWords.back}
            onPress={goBack}
            toName={openParts.at(-2)?.name ?? label}
          />
        )}
      </View>

      <Announcement words={pickOpenedWords(openParts, formatValue)} />

      <View
        accessibilityLabel={openName}
        onLayout={measureWidth}
        role="group"
        style={styles.map}
      >
        {placedParts.length == 0 && (
          <Text style={styles.quiet}>{shownWords.empty}</Text>
        )}

        {placedParts.length > 0 && (
          <TreemapMap
            chosenName={chosenName}
            parts={parts}
            placedParts={placedParts}
            room={room}
            view={shownView}
            {...partButtons}
          />
        )}
      </View>

      <CrossFade name={openName}>
        {smallParts.length > 0 && (
          <View style={styles.small}>
            <Text style={styles.quiet}>{shownWords.tooSmall}</Text>

            <View style={styles.smallNames}>
              {smallParts.map(function showSmallPart(placedPart) {
                return (
                  <SmallPart
                    key={placedPart.part.name}
                    formatValue={formatValue}
                    onPartPress={pressPart}
                    placedPart={placedPart}
                  />
                )
              })}
            </View>
          </View>
        )}
      </CrossFade>
    </Entrance>
  )
}

interface BackButtonProps {
  label: string
  toName: string
  onPress: () => void
}

function BackButton({ label, toName, onPress }: BackButtonProps) {
  const isRightToLeft = useRightToLeft()
  let arrow = <ChevronLeftIcon height={18} width={18} />

  if (isRightToLeft) {
    arrow = <ChevronRightIcon height={18} width={18} />
  }

  return (
    <Button
      entrance="none"
      icon={arrow}
      label={`${label}, ${toName}`}
      onPress={onPress}
      size="icon"
      style={BACK_BUTTON}
      variant="secondary"
    />
  )
}

const BACK_BUTTON: ViewStyle = { width: 44, height: 44 }

function pickOpenedWords(
  openParts: readonly TreemapPart[],
  formatValue: (amount: number) => string,
): string {
  const openPart = openParts.at(-1)

  if (openPart == null) {
    return ''
  }

  return `${openPart.name}, ${formatValue(readPartAmount(openPart))}`
}

function writeShare(share: number): string {
  const percent = share * 100

  if (percent < 1) {
    return `${percent.toFixed(1)}%`
  }

  return `${Math.round(percent)}%`
}

function readNameFit(
  { part, amount, box }: PlacedPart,
  formatValue: (amount: number) => string,
) {
  return fitName({ name: part.name, amount: formatValue(amount), box })
}

function TreemapMap({
  parts,
  placedParts,
  view,
  room,
  chosenName,
  ...partButtons
}: MapProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const tiles = listDrawnTiles({
    parts,
    room,
    view,
    accent: design.primaryInk,
  })

  return (
    <>
      <View aria-hidden={true} style={isRightToLeft && styles.mirrored}>
        <Svg
          height={room.height}
          preserveAspectRatio="none"
          viewBox={`0 0 ${room.width} ${room.height}`}
          width="100%"
        >
          {tiles.map(function drawTile(tile) {
            const isChosen = tile.depthBelowView == 1 && tile.name == chosenName
            const isInside = tile.depthBelowView > 1

            return (
              <Path
                d={writeTilePath(tile.box)}
                fill={tile.color}
                fillOpacity={
                  tile.strength *
                  pickWash({
                    isAccent: tile.color == design.primaryInk,
                    isChosen,
                  })
                }
                key={tile.path.join(' / ')}
                stroke={design.background}
                strokeOpacity={Number(isInside) * INNER_LINE_STRENGTH}
                strokeWidth={1}
              />
            )
          })}
        </Svg>
      </View>

      {placedParts.map(function showPart(placedPart) {
        const { name } = placedPart.part
        const ownTile = tiles.find(function isItsTile(tile) {
          return tile.depthBelowView == 1 && tile.name == name
        })

        return (
          <PartButton
            color={ownTile?.color ?? design.primaryInk}
            isChosen={name == chosenName}
            key={name}
            placedPart={placedPart}
            roomWidth={room.width}
            {...partButtons}
          />
        )
      })}
    </>
  )
}

const INNER_LINE_STRENGTH = 0.7

interface Wash {
  isAccent: boolean
  isChosen: boolean
}

function pickWash({ isAccent, isChosen }: Wash): number {
  if (isAccent && isChosen) {
    return CHOSEN_ACCENT_STRENGTH
  }

  if (isAccent) {
    return ACCENT_STRENGTH
  }

  if (isChosen) {
    return CHOSEN_COLOR_STRENGTH
  }

  return COLOR_STRENGTH
}

function PartButton({
  placedPart,
  roomWidth,
  color,
  isChosen,
  isMoving,
  words,
  formatValue,
  onChoose,
  onPartPress,
}: PartButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { part, amount, box } = placedPart
  const fit = readNameFit(placedPart, formatValue)
  const wash = {
    backgroundColor: color,
    opacity: pickWash({ isAccent: color == design.primaryInk, isChosen }),
  }

  function handlePress() {
    onPartPress(part)
  }

  function handleHover() {
    onChoose(part.name)
  }

  function handleLeave() {
    onChoose(null)
  }

  return (
    <Pressable
      accessibilityLabel={writeSpokenPart(placedPart, formatValue, words)}
      disabled={isMoving}
      onHoverIn={handleHover}
      onHoverOut={handleLeave}
      onPress={handlePress}
      role="button"
      style={[
        styles.part,
        {
          start: `${(box.left / roomWidth) * 100}%`,
          top: box.top,
          width: `${(box.width / roomWidth) * 100}%`,
          height: box.height,
        },
        isMoving && styles.unseen,
      ]}
    >
      {fit != 'none' && (
        <View style={styles.nameCover}>
          <View style={[StyleSheet.absoluteFill, wash]} />
          <Text numberOfLines={1} style={styles.partName}>
            {part.name}
          </Text>
          {fit == 'nameAndAmount' && (
            <Text numberOfLines={1} style={styles.partAmount}>
              {formatValue(amount)}
            </Text>
          )}
        </View>
      )}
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

// The same as its area, but large enough to be read and pressed.
function SmallPart({ placedPart, formatValue, onPartPress }: SmallPartProps) {
  const styles = useStyles(createStyles)
  const { part, amount, share } = placedPart

  function handlePress() {
    onPartPress(part)
  }

  return (
    <Pressable onPress={handlePress} role="button" style={styles.smallPart}>
      <Text style={styles.partName}>{part.name}</Text>
      <Text style={styles.partAmount}>
        {`${formatValue(amount)}, ${writeShare(share)}`}
      </Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      gap: design.actionGap,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 48,
      gap: design.dialogGap,
    },
    heading: {
      flexShrink: 1,
      gap: 1,
      borderRadius: design.radiusMedium,
    },
    headingName: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    headingAmount: {
      color: design.foreground,
      fontSize: design.titleSize + 2,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.3,
    },
    map: {
      width: '100%',
      height: MAP_HEIGHT,
      overflow: 'hidden',
    },
    mirrored: {
      transform: [{ scaleX: -1 }],
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
    },
    part: {
      position: 'absolute',
      alignItems: 'flex-start',
      padding: NAME_PADDING,
      borderRadius: 7,
      ...drawInsideRing(7),
    },
    unseen: {
      opacity: 0,
    },
    // Hides the fine lines behind the name. With the same wash on top it looks
    // like the area itself.
    nameCover: {
      // Under the ring of the part, which would be hidden otherwise.
      zIndex: -1,
      maxWidth: '100%',
      marginTop: 3 - NAME_PADDING,
      paddingTop: NAME_PADDING - 3,
      backgroundColor: design.background,
    },
    partName: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 18,
    },
    partAmount: {
      color: design.foreground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    small: {
      paddingTop: design.captionGap,
    },
    smallNames: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.dialogGap,
    },
    smallPart: {
      minHeight: 44,
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
    },
  })

  return styles
}

prepareStyles(createStyles)
