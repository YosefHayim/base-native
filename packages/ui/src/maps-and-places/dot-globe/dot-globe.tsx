import { type ComponentRef, type ReactNode, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useLanguage,
  useStyles,
} from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { useOwnValue } from '../../hooks/use-own-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import type { MapPoint } from '../location-picker/points'
import { PlacesMapCard } from '../places-map/card'
import type { MapPlace } from '../places-map/groups'
import { PlacesMapList } from '../places-map/list'
import type { GlobeArc } from './sphere'
import { DotGlobeStage } from './stage'
import { type DotGlobeWords, englishDotGlobeWords } from './words'

export type { MapPlace } from '../places-map/groups'
export type { GlobeArc } from './sphere'

interface DotGlobeProps {
  places: readonly MapPlace[]
  // Such as trips. Each goes from one place to another, the shortest way.
  arcs?: readonly GlobeArc[]
  // The id of the chosen place.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  // What faces you at the start.
  defaultCenter?: MapPoint
  // Whether it turns while nobody touches it.
  turnsAlone?: boolean
  // More about the chosen place, under its title.
  renderPlace?: (place: MapPlace) => ReactNode
  // On an iPhone, turn off scrollEnabled of the page around the globe while it
  // is true.
  onLiftedChange?: (lifted: boolean) => void
  words?: SomeWords<DotGlobeWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const EUROPE_AND_AFRICA: MapPoint = { latitude: 22, longitude: 8 }
const NO_ARCS: readonly GlobeArc[] = []

export function DotGlobe({
  places,
  arcs = NO_ARCS,
  value,
  defaultValue = null,
  onValueChange,
  defaultCenter = EUROPE_AND_AFRICA,
  turnsAlone = true,
  renderPlace,
  onLiftedChange,
  words: passedWords,
  style,
  entrance,
}: DotGlobeProps) {
  const styles = useStyles(createStyles)
  const { locale } = useLanguage()
  const words = useWords('dotGlobe', englishDotGlobeWords, passedWords)
  const isMotionReduced = useReducedMotion()
  const [chosenId, changeChosenId] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [isListOpen, setIsListOpen] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [choiceCount, setChoiceCount] = useState(0)

  const listButton = useRef<ComponentRef<typeof View>>(null)

  const chosenPlace =
    places.find(function isChosen(place) {
      return place.id == chosenId
    }) ?? null

  const shownCount = places.length.toLocaleString(locale)
  const listTitle = words.allPlaces(places.length, shownCount)
  const canPause = turnsAlone && isMotionReduced == false

  function choose(place: MapPlace | null) {
    const nextId = place?.id ?? null

    setIsListOpen(false)
    setChoiceCount(choiceCount + 1)

    if (nextId == chosenId) {
      return
    }

    changeChosenId(nextId)
  }

  function handleListPress() {
    setIsListOpen(isListOpen == false)
  }

  function handleListClose() {
    setIsListOpen(false)
    listButton.current?.focus()
  }

  // The row that had the focus goes away with the list.
  function handleListChoose(place: MapPlace) {
    choose(place)
    listButton.current?.focus()
  }

  function handleCardClose() {
    choose(null)
    listButton.current?.focus()
  }

  function handlePausePress() {
    setIsPaused(isPaused == false)
  }

  return (
    <Entrance preset={entrance} style={[styles.outside, style]}>
      <DotGlobeStage
        arcs={arcs}
        choiceCount={choiceCount}
        chosenPlace={chosenPlace}
        isPaused={isPaused}
        label={words.globe}
        onLiftedChange={onLiftedChange}
        onPress={choose}
        places={places}
        startTurn={defaultCenter}
        turnsAlone={turnsAlone}
      />

      <View pointerEvents="box-none" style={styles.top}>
        {places.length > 0 && (
          <Pressable
            accessibilityRole="button"
            aria-expanded={isListOpen}
            onPress={handleListPress}
            ref={listButton}
            style={function pickStyle({ pressed }) {
              return [
                styles.plate,
                styles.listButton,
                pressed && styles.pressed,
              ]
            }}
          >
            <Text style={styles.listWords}>{listTitle}</Text>
          </Pressable>
        )}

        {canPause && (
          <PauseButton
            isPaused={isPaused}
            onPress={handlePausePress}
            words={words}
          />
        )}
      </View>

      <View pointerEvents="box-none" style={styles.bottom}>
        {isListOpen && (
          <PlacesMapList
            chosenId={chosenId}
            closeLabel={words.close}
            onChoose={handleListChoose}
            onClose={handleListClose}
            places={places}
            showMoreLabel={words.showMore}
            title={listTitle}
          />
        )}

        {isListOpen == false && chosenPlace != null && (
          <PlacesMapCard
            closeLabel={words.close}
            onClose={handleCardClose}
            place={chosenPlace}
          >
            {renderPlace?.(chosenPlace)}
          </PlacesMapCard>
        )}
      </View>

      <Announcement words={chosenPlace?.title ?? ''} />
    </Entrance>
  )
}

interface PauseButtonProps {
  isPaused: boolean
  words: DotGlobeWords
  onPress: () => void
}

// Whatever moves on its own can be stopped.
function PauseButton({ isPaused, words, onPress }: PauseButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  let label = words.pause
  let sign = 'M7 5V15M13 5V15'

  if (isPaused) {
    label = words.play
    sign = 'M7 4.5L15.5 10L7 15.5Z'
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={function pickStyle({ pressed }) {
        return [styles.plate, styles.pause, pressed && styles.pressed]
      }}
    >
      <Svg
        fill="none"
        height={20}
        stroke={design.foreground}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        viewBox="0 0 20 20"
        width={20}
      >
        <Path d={sign} />
      </Svg>
    </Pressable>
  )
}

const DEFAULT_HEIGHT = 440
const EDGE = 10

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
      height: DEFAULT_HEIGHT,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: EDGE,
      padding: EDGE,
    },
    plate: {
      minHeight: TOUCH_SIDE,
      minWidth: TOUCH_SIDE,
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: design.panelShadow,
    },
    listButton: {
      paddingHorizontal: 14,
    },
    pause: {
      alignItems: 'center',
      marginStart: 'auto',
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
    // From here down it is free for the list and the card.
    bottom: {
      position: 'absolute',
      top: TOUCH_SIDE + EDGE * 2,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'flex-start',
      justifyContent: 'flex-end',
      padding: EDGE,
    },
  })

  return styles
}

prepareStyles(createStyles)
