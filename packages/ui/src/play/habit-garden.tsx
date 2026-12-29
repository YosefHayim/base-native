import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { EndlessMove } from '../motion/endless-move'
import type { MoveStop } from '../motion/endless-move-stops'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import {
  type HabitGardenVariant,
  PlantAboveGround,
  PlantBelowGround,
  pickPlantInks,
} from './habit-garden-drawing'
import {
  type HabitStage,
  measureGrowth,
  pickStage,
} from './habit-garden-growth'
import {
  type HabitPlantKind,
  pickPlantDesign,
  pickPlantKind,
} from './habit-garden-plants'

export type { HabitGardenVariant } from './habit-garden-drawing'
export type { HabitStage } from './habit-garden-growth'
export type { HabitPlantKind } from './habit-garden-plants'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    habitGarden: HabitGardenWords
  }
}

interface HabitGardenWords extends Record<HabitStage, string> {
  days: (count: number) => string
  missedDays: (count: number) => string
}

const englishWords = {
  days: function writeDays(count: number) {
    if (count == 1) {
      return '1 day'
    }

    return `${count} days`
  },
  // Only heard, with a screen reader.
  missedDays: function writeMissedDays(count: number) {
    if (count == 1) {
      return '1 day missed'
    }

    return `${count} days missed`
  },
  seed: 'a seed',
  sprout: 'sprouting',
  leaf: 'in leaf',
  bud: 'in bud',
  flower: 'in flower',
}

export type HabitGardenSize = 'sm' | 'md' | 'lg'

export interface GardenHabit {
  id: string
  label: string
  days: number
  missedDays?: number
  plant?: HabitPlantKind
}

interface HabitGardenProps {
  habits: readonly GardenHabit[]
  daysToFlower?: number
  onHabitPress?: (habitId: string) => void
  variant?: HabitGardenVariant
  size?: HabitGardenSize
  formatDays?: (days: number) => string
  formatMissedDays?: (missedDays: number) => string
  numberEffect?: NumberEffect
  stageLabels?: Readonly<Record<HabitStage, string>>
  style?: StyleProp<ViewStyle>
}

interface Pebble {
  start: `${number}%`
  top: number
  width: number
  height: number
}

interface PlotProps {
  habit: GardenHabit
  plotIndex: number
  growth: number
  daysLabel: string
  numberEffect: NumberEffect | undefined
  variant: HabitGardenVariant
  size: HabitGardenSize
}

export function HabitGarden({
  habits,
  daysToFlower = 12,
  onHabitPress,
  variant = 'natural',
  size = 'md',
  formatDays,
  formatMissedDays,
  numberEffect,
  stageLabels,
  style,
}: HabitGardenProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('habitGarden', englishWords, {
    days: formatDays,
    missedDays: formatMissedDays,
    ...stageLabels,
  })
  const scale = pickScale(size)
  const soilPlace = { top: PLANT_HEIGHT * scale }

  function describeHabit(habit: GardenHabit) {
    const growth = measureGrowth(habit.days, daysToFlower)
    const stage = pickStage(growth)
    const facts = [habit.label, words.days(habit.days), words[stage]]
    const missedDays = habit.missedDays ?? 0

    if (missedDays > 0) {
      facts.push(words.missedDays(missedDays))
    }

    return facts.join(', ')
  }

  function showPlot(habit: GardenHabit, plotIndex: number) {
    const plot = (
      <Plot
        daysLabel={words.days(habit.days)}
        growth={measureGrowth(habit.days, daysToFlower)}
        habit={habit}
        numberEffect={numberEffect}
        plotIndex={plotIndex}
        size={size}
        variant={variant}
      />
    )

    if (onHabitPress == null) {
      return (
        <View
          accessibilityLabel={describeHabit(habit)}
          accessibilityRole="image"
          accessible
          key={habit.id}
          style={looks.plot}
        >
          {plot}
        </View>
      )
    }

    function handlePress() {
      if (onHabitPress != null) {
        onHabitPress(habit.id)
      }
    }

    return (
      <Pressable
        accessibilityLabel={describeHabit(habit)}
        accessibilityRole="button"
        key={habit.id}
        onPress={handlePress}
        style={looks.plot}
      >
        {plot}
      </Pressable>
    )
  }

  return (
    <View style={[looks.garden, style]}>
      <View style={[looks.soil, soilPlace]}>
        {PEBBLES.map(function layPebble({ start, top, width, height }) {
          const pebblePlace = {
            start,
            top: top * scale,
            width: width * scale,
            height: height * scale,
          }

          return <View key={start} style={[looks.pebble, pebblePlace]} />
        })}
      </View>
      {habits.map(showPlot)}
    </View>
  )
}

function Plot({
  habit,
  plotIndex,
  growth,
  daysLabel,
  numberEffect,
  variant,
  size,
}: PlotProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const shownGrowth = useSmoothNumber(growth)
  const shownMissedDays = useSmoothNumber(habit.missedDays ?? 0)
  const isMotionReduced = useReducedMotion()

  const kind = habit.plant ?? pickPlantKind(plotIndex)
  const inks = pickPlantInks(variant, kind, design)
  const scale = pickScale(size)
  const width = PLANT_WIDTH * scale
  const startOfDrawing = PLANT_WIDTH / -2
  const plantSvgHeight = PLANT_HEIGHT + LEAF_ROOM
  const soilSvgHeight = SOIL_DEPTH + MOUND_HEIGHT

  const soilPlace = { top: (PLANT_HEIGHT - MOUND_HEIGHT) * scale }
  const plantPlace = { marginBottom: (SOIL_DEPTH - LEAF_ROOM) * scale }

  return (
    <View aria-hidden pointerEvents="none" style={looks.plotContent}>
      <View style={[looks.plotSoil, soilPlace]}>
        <Svg
          height={soilSvgHeight * scale}
          viewBox={`${startOfDrawing} ${-MOUND_HEIGHT} ${PLANT_WIDTH} ${soilSvgHeight}`}
          width={width}
        >
          <Path
            d="M-34 0.5C-18 0.5 -12 -5 0 -5C12 -5 18 0.5 34 0.5Z"
            fill={design.secondary}
          />
          <PlantBelowGround growth={shownGrowth} inks={inks} />
        </Svg>
      </View>

      <EndlessMove
        stops={pickBreeze(plotIndex, isMotionReduced)}
        style={[looks.plant, plantPlace]}
      >
        <Svg
          height={plantSvgHeight * scale}
          viewBox={`${startOfDrawing} ${-PLANT_HEIGHT} ${PLANT_WIDTH} ${plantSvgHeight}`}
          width={width}
        >
          <PlantAboveGround
            plantDesign={pickPlantDesign(kind)}
            growth={shownGrowth}
            inks={inks}
            missedDays={shownMissedDays}
          />
        </Svg>
      </EndlessMove>

      <View style={looks.caption}>
        <Text numberOfLines={1} style={looks.name}>
          {habit.label}
        </Text>
        <MovingNumber
          effect={numberEffect}
          numberOfLines={1}
          style={looks.days}
        >
          {daysLabel}
        </MovingNumber>
      </View>
    </View>
  )
}

// Follows a number that jumps, so a plant grows instead of being swapped.
function useSmoothNumber(target: number): number {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [shownNumber, setShownNumber] = useState(target)
  const [moving] = useState(function createMoving() {
    return new Animated.Value(target)
  })

  useEffect(
    function redrawWhileMoving() {
      const listener = moving.addListener(function redraw({ value }) {
        setShownNumber(value)
      })

      return function stopRedrawing() {
        moving.removeListener(listener)
      }
    },
    [moving],
  )

  useEffect(
    function moveToTarget() {
      if (isMotionReduced) {
        moving.setValue(target)

        return
      }

      const move = Animated.timing(moving, {
        toValue: target,
        duration: GROW_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.back(1.6)),
        useNativeDriver: false,
      })

      move.start()

      return function stopMove() {
        move.stop()
      }
    },
    [isMotionReduced, moving, target, timeScale],
  )

  if (isMotionReduced) {
    return target
  }

  return shownNumber
}

function pickBreeze(plotIndex: number, isMotionReduced: boolean) {
  if (isMotionReduced) {
    return noWind
  }

  return breezes[plotIndex % breezes.length] ?? noWind
}

function planBreeze(milliseconds: number): MoveStop[] {
  return [
    { rotateDegrees: 0 },
    {
      rotateDegrees: 1.4,
      milliseconds: milliseconds * 1.6,
      curve: 'sineOut',
    },
    {
      rotateDegrees: -0.98,
      milliseconds: milliseconds * 1.12,
      curve: 'sineInOut',
    },
    { rotateDegrees: 0, milliseconds, curve: 'sineIn' },
  ]
}

const noWind: MoveStop[] = [{ rotateDegrees: 0 }]

// Different times, so that plants never move like one row.
const breezes = [1900, 2170, 2440, 2710].map(planBreeze)

const PLANT_WIDTH = 160
const PLANT_HEIGHT = 204
const SOIL_DEPTH = 48
const MOUND_HEIGHT = 6
// A low leaf may hang in front of the ground.
const LEAF_ROOM = 12
const GROW_MILLISECONDS = 1100

const PEBBLES: readonly Pebble[] = [
  { start: '4%', top: 12, width: 5, height: 3 },
  { start: '9%', top: 31, width: 3, height: 2 },
  { start: '31%', top: 27, width: 6, height: 4 },
  { start: '36%', top: 9, width: 3, height: 2 },
  { start: '62%', top: 12, width: 5, height: 3 },
  { start: '68%', top: 33, width: 4, height: 3 },
  { start: '94%', top: 23, width: 6, height: 4 },
]

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    garden: {
      alignSelf: 'stretch',
      flexDirection: 'row',
    },
    soil: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    pebble: {
      position: 'absolute',
      borderRadius: 3,
      backgroundColor: design.switchTrack,
    },
    plot: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 0,
      minWidth: 0,
      borderRadius: design.radiusLarge,
    },
    // A plant is wider than a narrow plot, so its leaves reach over the next one.
    plotContent: {
      alignItems: 'center',
    },
    plotSoil: {
      position: 'absolute',
    },
    plant: {
      transformOrigin: 'bottom',
    },
    caption: {
      maxWidth: '100%',
      alignItems: 'center',
      paddingHorizontal: 4,
      paddingBottom: design.actionGap + 4,
    },
    name: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      letterSpacing: -0.1,
    },
    days: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      fontVariant: ['tabular-nums'],
    },
  })

  return looks
}

function pickScale(size: HabitGardenSize): number {
  switch (size) {
    case 'sm':
      return 0.6

    case 'md':
      return 0.9

    case 'lg':
      return 1.25
  }
}

prepareLooks(describeLooks)
