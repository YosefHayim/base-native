import { type ComponentRef, useRef, useState } from 'react'
import {
  type Animated,
  type LayoutChangeEvent,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useMarkerChoices } from '../hooks/use-marker-choices'
import { useRadioKeys } from '../hooks/use-radio-keys'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { ScrollFade, useScrollFade } from '../layout/scroll-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingMarker } from '../motion/moving-marker'
import { readCenteredOffset } from './centered-offset'
import { Chip, type ChipSize, FoldChip, PLATE_HEIGHTS } from './chip-group-chip'
import { type ChipGroupChip, listFoldedChips } from './chip-group-rules'
import type { ChipGroupWords } from './chip-group-words'

interface ChipLayoutProps {
  type: 'single' | 'multiple'
  label: string
  chips: readonly ChipGroupChip[]
  chosenValues: readonly string[]
  isFull: boolean
  isGroupDisabled: boolean
  size: ChipSize
  pulse: Animated.Value
  onPress: (value: string) => void
}

interface ChipRowsProps extends ChipLayoutProps {
  visibleCount: number
  words: ChipGroupWords
}

interface ChipLaneProps extends ChipLayoutProps {
  fadeColor: string | undefined
}

interface ChipFrame {
  left: number
  width: number
}

// Chips on as many lines as they need. The rest waits behind "3 more".
export function ChipRows({ visibleCount, words, ...group }: ChipRowsProps) {
  const styles = useStyles(createStyles)
  const readChipRole = useChipRoles(group)
  const [isOpen, setIsOpen] = useState(false)
  // A chip that was let go stays where it is until the group folds again.
  const [releasedValues, setReleasedValues] = useState<readonly string[]>([])

  const foldedChips = listFoldedChips({
    chips: group.chips,
    visibleCount,
    keptValues: [...group.chosenValues, ...releasedValues],
  })
  const canFold = visibleCount < group.chips.length
  const hiddenCount = group.chips.length - foldedChips.length
  let shownChips = foldedChips
  let foldLabel = words.more(hiddenCount)

  if (isOpen) {
    shownChips = group.chips
    foldLabel = words.fewer
  }

  function pressChip(value: string) {
    setReleasedValues([...releasedValues, value])
    group.onPress(value)
  }

  function toggleFold() {
    setReleasedValues([])
    setIsOpen(isOpen == false)
  }

  return (
    <View
      accessibilityLabel={group.label}
      role={pickGroupRole(group.type)}
      style={styles.rows}
    >
      {shownChips.map(function showChip(chip) {
        const isChosen = group.chosenValues.includes(chip.value)
        const wasHidden = isOpen && foldedChips.includes(chip) == false
        // A chip that was hidden comes in the way the app chose.
        let arrival: EntrancePreset | undefined = 'none'

        if (wasHidden) {
          arrival = undefined
        }

        return (
          <Entrance key={chip.value} preset={arrival} style={styles.place}>
            <Chip
              {...readChipRole(chip.value)}
              chip={chip}
              hasOwnFill={true}
              isChosen={isChosen}
              isDisabled={group.isGroupDisabled || chip.disabled == true}
              isMarked={isChosen}
              isMuted={group.isFull && isChosen == false}
              pulse={group.pulse}
              size={group.size}
              onPress={function pressThisChip() {
                pressChip(chip.value)
              }}
            />
          </Entrance>
        )
      })}

      {canFold && (isOpen || hiddenCount > 0) && (
        <FoldChip
          isOpen={isOpen}
          label={foldLabel}
          size={group.size}
          onPress={toggleFold}
        />
      )}
    </View>
  )
}

// One line that scrolls. The pressed chip comes to the middle, so its
// neighbors on both sides are always in reach.
export function ChipLane({ fadeColor, ...group }: ChipLaneProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const readChipRole = useChipRoles(group)
  const track = useScrollFade('horizontal')
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null)
  const chipFrames = useRef(new Map<string, ChipFrame>())

  const isSingle = group.type == 'single'
  const plateHeight = PLATE_HEIGHTS[group.size]
  const marker = useMarkerChoices({
    value: readMarkedValue(group),
    onChoose: group.onPress,
  })

  function rememberFrame(value: string, event: LayoutChangeEvent) {
    const { x, width } = event.nativeEvent.layout

    chipFrames.current.set(value, { left: x, width })
  }

  function bringToMiddle(value: string) {
    const frame = chipFrames.current.get(value)

    if (frame == null) {
      return
    }

    const offset = readCenteredOffset({
      center: frame.left + frame.width / 2,
      contentLength: track.contentLength,
      windowLength: track.windowLength,
      countsBackwards: isRightToLeft && Platform.OS == 'web',
    })

    scroller.current?.scrollTo({
      x: offset,
      animated: isMotionReduced == false,
    })
  }

  // The other direction puts every chip in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <ScrollFade
      entrance="none"
      fadeColor={fadeColor ?? design.background}
      key={String(isRightToLeft)}
      track={track}
    >
      <ScrollView
        contentContainerStyle={styles.laneWords}
        horizontal={true}
        ref={scroller}
        showsHorizontalScrollIndicator={false}
        style={styles.lane}
        {...track.listProps}
      >
        <View
          accessibilityLabel={group.label}
          role={pickGroupRole(group.type)}
          style={styles.line}
        >
          {marker.goal != null && (
            <View style={[styles.markerRoom, { height: plateHeight }]}>
              <MovingMarker
                goal={marker.goal}
                raised={false}
                radius={design.radiusExtraLarge}
                style={styles.marker}
                thickness={plateHeight}
                onMove={marker.followMarker}
              />
            </View>
          )}

          {group.chips.map(function showChip(chip) {
            const { value } = chip
            const isChosen = group.chosenValues.includes(value)
            const { onLayout, onPressIn, onPressOut } =
              marker.readChoiceEvents(value)
            const isUnderMarker = isSingle && marker.shownValue == value
            // The marker comes once it is measured. Until then the words of the
            // chosen chip would stand on nothing.
            const waitsForMarker = isUnderMarker && marker.goal == null

            return (
              <Chip
                {...readChipRole(value)}
                chip={chip}
                hasOwnFill={isSingle == false || waitsForMarker}
                isChosen={isChosen}
                isDisabled={group.isGroupDisabled || chip.disabled == true}
                isMarked={isUnderMarker || (isSingle == false && isChosen)}
                isMuted={group.isFull && isChosen == false}
                key={value}
                pulse={group.pulse}
                size={group.size}
                onLayout={function measureChip(event) {
                  onLayout(event)
                  rememberFrame(value, event)
                }}
                onPress={function pressThisChip() {
                  bringToMiddle(value)
                  group.onPress(value)
                }}
                onPressIn={onPressIn}
                onPressOut={onPressOut}
              />
            )
          })}
        </View>
      </ScrollView>
    </ScrollFade>
  )
}

// Of one choice the arrow keys choose. Several are boxes to tick, one by one.
function useChipRoles({
  type,
  chips,
  chosenValues,
  isGroupDisabled,
  onPress,
}: ChipLayoutProps) {
  const enabledChips = chips.filter(function isEnabled(chip) {
    return isGroupDisabled == false && chip.disabled != true
  })

  const readRadioParts = useRadioKeys({
    ids: enabledChips.map(function readValue(chip) {
      return chip.value
    }),
    chosenId: chosenValues[0] ?? null,
    onChoose: onPress,
  })

  return function readChipRole(value: string) {
    if (type == 'multiple') {
      return { role: 'checkbox' as const }
    }

    const { ref, tabIndex, onKeyDown } = readRadioParts(value)

    return { role: 'radio' as const, ref, tabIndex, onKeyDown }
  }
}

function pickGroupRole(type: ChipLayoutProps['type']) {
  if (type == 'single') {
    return 'radiogroup'
  }

  return 'group'
}

function readMarkedValue({ type, chosenValues }: ChipLayoutProps) {
  if (type == 'multiple') {
    return null
  }

  return chosenValues[0] ?? null
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    rows: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: design.actionGap,
    },
    place: {
      maxWidth: '100%',
    },
    // The lane cuts off what stands out, so the ring of its first and last chip
    // gets room.
    lane: {
      flexGrow: 0,
      marginHorizontal: -4,
    },
    laneWords: {
      paddingHorizontal: 4,
    },
    line: {
      flexDirection: 'row',
      gap: design.actionGap,
    },
    markerRoom: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      marginVertical: 'auto',
    },
    marker: {
      backgroundColor: design.primary,
    },
  })

  return styles
}

prepareStyles(createStyles)
