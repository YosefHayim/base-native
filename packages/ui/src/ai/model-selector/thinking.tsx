import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useMarkerChoices } from '../../hooks/use-marker-choices'
import { useRadioKeys } from '../../hooks/use-radio-keys'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { MovingMarker } from '../../motion/moving-marker'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import {
  type AiModel,
  LEVELS_BY_LENGTH,
  type ModelThinking,
  type ThinkingLevel,
} from './rules'
import type { ModelSelectorWords } from './words'

interface ThinkingBarsProps {
  level: ThinkingLevel
}

// The thinking time as four rising bars, where a word has no room.
export function ThinkingBars({ level }: ThinkingBarsProps) {
  const styles = useStyles(createStyles)
  const levelPlace = LEVELS_BY_LENGTH.indexOf(level)

  return (
    <View style={styles.bars}>
      {LEVELS_BY_LENGTH.map(function drawBar(barLevel, place) {
        return (
          <View
            key={barLevel}
            style={[
              styles.bar,
              { height: LOWEST_BAR + place * BAR_STEP },
              place <= levelPlace && styles.filledBar,
            ]}
          />
        )
      })}
    </View>
  )
}

const LOWEST_BAR = 4
const BAR_STEP = 2.5

interface ThinkingChoiceProps {
  model: AiModel
  chosenThinking: ModelThinking | null
  words: ModelSelectorWords
  onChoose: (level: ThinkingLevel) => void
}

// How long the model thinks, and what that costs. It keeps its height where a
// model has nothing to choose, so the list above it stays still.
export function ThinkingChoice({
  model,
  chosenThinking,
  words,
  onChoose,
}: ThinkingChoiceProps) {
  const styles = useStyles(createStyles)
  const { thinking = [] } = model

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <Text style={styles.title}>{words.thinking}</Text>
        {chosenThinking?.note != null && (
          <MovingNumber style={styles.note} usualEffect="roll">
            {chosenThinking.note}
          </MovingNumber>
        )}
      </View>

      {chosenThinking == null && (
        <View style={styles.nothingToChoose}>
          <Text style={styles.note}>
            {words.answersAtOnce.replace('{model}', model.name)}
          </Text>
        </View>
      )}

      {chosenThinking != null && (
        <LevelTrack
          chosenLevel={chosenThinking.level}
          key={model.id}
          thinking={thinking}
          words={words}
          onChoose={onChoose}
        />
      )}
    </View>
  )
}

interface LevelTrackProps {
  thinking: readonly ModelThinking[]
  chosenLevel: ThinkingLevel
  words: ModelSelectorWords
  onChoose: (level: ThinkingLevel) => void
}

function LevelTrack({
  thinking,
  chosenLevel,
  words,
  onChoose,
}: LevelTrackProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  function chooseLevel(pressedLevel: string) {
    for (const { level } of thinking) {
      if (level == pressedLevel && level != chosenLevel) {
        onChoose(level)
      }
    }
  }

  const marker = useMarkerChoices({ value: chosenLevel, onChoose: chooseLevel })
  const readRadioParts = useRadioKeys({
    ids: thinking.map(function readLevel({ level }) {
      return level
    }),
    chosenId: chosenLevel,
    onChoose: chooseLevel,
  })

  // The other direction puts every level in a new place, and a browser only
  // reports a new size.
  return (
    <View
      accessibilityLabel={words.thinking}
      key={String(isRightToLeft)}
      role="radiogroup"
      style={styles.track}
    >
      <View style={styles.levels} {...marker.touches}>
        {marker.goal != null && (
          <MovingMarker
            goal={marker.goal}
            radius={Math.max(design.radiusLarge - TRACK_PADDING, 0)}
            thickness={marker.thickness}
            onMove={marker.followMarker}
          />
        )}

        {thinking.map(function drawLevel({ level, note }) {
          const { onLayout, ...pressParts } = marker.readChoiceEvents(level)
          const spokenLabel = [words[level], note].filter(Boolean).join(', ')

          return (
            <Pressable
              {...readRadioParts(level)}
              {...pressParts}
              accessibilityLabel={spokenLabel}
              aria-checked={level == chosenLevel}
              hitSlop={TRACK_PADDING + 2}
              key={level}
              style={styles.level}
              onLayout={onLayout}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.levelName,
                  level == marker.shownValue && styles.chosenLevelName,
                ]}
              >
                {words[level]}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const TRACK_PADDING = 3
const TRACK_HEIGHT = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bars: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 2,
    },
    bar: {
      width: 3,
      borderRadius: 1.5,
      backgroundColor: design.switchTrack,
    },
    filledBar: {
      backgroundColor: design.foreground,
    },
    section: {
      gap: 8,
      paddingHorizontal: 8,
      paddingTop: 12,
      paddingBottom: 8,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingHorizontal: 4,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize - 1,
      fontWeight: '600',
      lineHeight: 18,
    },
    note: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    nothingToChoose: {
      height: TRACK_HEIGHT,
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    track: {
      height: TRACK_HEIGHT,
      padding: TRACK_PADDING,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    levels: {
      flex: 1,
      flexDirection: 'row',
      ...scrollsUpAndDown,
      userSelect: 'none',
    },
    level: {
      flex: 1,
      minWidth: 0,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 2,
    },
    levelName: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontWeight: '500',
    },
    chosenLevelName: {
      color: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
