import { useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  type LayoutChangeEvent,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { useLocale } from '../design/locale'
import { useMovingPose } from '../hooks/use-moving-pose'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import {
  isSpringStill,
  moveSpring,
  type Spring,
} from '../motion/moving-marker-shape'
import { Text } from '../words-and-labels/text'
import { WeightBlock } from './weighing-scale-block'
import {
  PAN_HEIGHT,
  PAN_TRAVEL,
  readPanDown,
  ScaleDrawing,
} from './weighing-scale-drawing'
import {
  findHeavierSide,
  moveWeight,
  nameWeights,
  pickOtherSide,
  readLead,
  readTip,
  readWeight,
  type ScaleSide,
  type ScaleWeight,
  type SideTotals,
  stackPiles,
  sumSides,
} from './weighing-scale-rules'

export type { ScaleSide, ScaleWeight } from './weighing-scale-rules'

interface BlockWords {
  label: string
  amount: string
  sideName: string
  otherSideName: string
}

interface WeighingScaleWords {
  empty: string
  level: string
  heavier: (sideName: string, amount: string) => string
  // Only heard, with a screen reader.
  scale: string
  block: (blockWords: BlockWords) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    weighingScale: WeighingScaleWords
  }
}

const englishWords: WeighingScaleWords = {
  empty: 'Nothing on the scale',
  level: 'Both sides weigh the same',
  heavier: function writeHeavier(sideName, amount) {
    return `${sideName} weighs ${amount} more`
  },
  scale: 'Scale',
  block: function writeBlock({ label, amount, sideName, otherSideName }) {
    return `${label}, weighs ${amount}, on ${sideName}. Move to ${otherSideName}`
  },
}

interface WeighingScaleProps {
  startLabel: string
  endLabel: string
  weights?: readonly ScaleWeight[]
  defaultWeights?: readonly ScaleWeight[]
  onWeightsChange?: (weights: ScaleWeight[]) => void
  formatWeight?: (weight: number) => string
  label?: string
  emptyLabel?: string
  levelLabel?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface SideCaptionProps {
  label: string
  total: string
}

export function WeighingScale({
  startLabel,
  endLabel,
  weights: heldWeights,
  defaultWeights = NO_WEIGHTS,
  onWeightsChange,
  formatWeight: passedFormatWeight,
  label,
  emptyLabel,
  levelLabel,
  disabled = false,
  style,
}: WeighingScaleProps) {
  const words = useWords('weighingScale', englishWords, {
    scale: label,
    empty: emptyLabel,
    level: levelLabel,
  })
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const locale = useLocale()
  const [weights, changeWeights] = useOwnValue(
    heldWeights,
    defaultWeights,
    onWeightsChange,
  )
  const [keysInAir, setKeysInAir] = useState<readonly string[]>([])
  const [stageWidth, setStageWidth] = useState(WIDTH_BEFORE_MEASURING)
  const namedWeights = nameWeights(weights)
  const [firstKeys] = useState(function readFirstKeys() {
    return namedWeights.map(function readKey({ key }) {
      return key
    })
  })

  // A weight in the air pulls on neither side, so the beam moves when it lands.
  const standingWeights = namedWeights
    .filter(function stands({ key }) {
      return keysInAir.includes(key) == false
    })
    .map(function readStanding({ weight }) {
      return weight
    })
  const standingTotals = sumSides(standingWeights)
  const tip = useBeam(readTip(standingTotals))

  const totals = sumSides(weights)
  const heights = weights.map(readBlockHeight)
  const pileRoom = Math.max(sum(heights), LEAST_PILE_ROOM)
  const standsAt = stackPiles({ weights, heightOf: readBlockHeight })

  const outcome = writeOutcome(totals)

  useSpokenOutcomeOnIphone(outcome)

  function readBlockHeight(weight: ScaleWeight): number {
    const heaviest = Math.max(...weights.map(readWeight), 1)
    const share = readWeight(weight) / heaviest

    return LOWEST_BLOCK + Math.round(share * MORE_FOR_THE_HEAVIEST)
  }

  function formatWeight(weight: number): string {
    if (passedFormatWeight != null) {
      return passedFormatWeight(weight)
    }

    return weight.toLocaleString(locale)
  }

  function readSideName(side: ScaleSide): string {
    if (side == 'start') {
      return startLabel
    }

    return endLabel
  }

  function writeOutcome({ start, end }: SideTotals): string {
    if (weights.length == 0) {
      return words.empty
    }

    const heavierSide = findHeavierSide({ start, end })

    if (heavierSide == null) {
      return words.level
    }

    const lead = formatWeight(readLead({ start, end }))

    return words.heavier(readSideName(heavierSide), lead)
  }

  function putOnSide(key: string, side: ScaleSide) {
    const nextWeights = moveWeight({ weights, key, side })
    const hasMoved = nextWeights.some(function standsElsewhere(weight) {
      return weights.includes(weight) == false
    })

    if (disabled || hasMoved == false) {
      return
    }

    changeWeights(nextWeights)
  }

  function changeAir(key: string, isInAir: boolean) {
    const isAlreadyInAir = keysInAir.includes(key)

    if (isInAir == isAlreadyInAir) {
      return
    }

    if (isInAir) {
      setKeysInAir(function takeOff(keys) {
        return [...keys, key]
      })
      return
    }

    vibrate('tick')
    setKeysInAir(function land(keys) {
      return keys.filter(function isOther(otherKey) {
        return otherKey != key
      })
    })
  }

  function rememberWidth(event: LayoutChangeEvent) {
    const measuredWidth = event.nativeEvent.layout.width

    if (measuredWidth > 0) {
      setStageWidth(measuredWidth)
    }
  }

  return (
    <View
      accessibilityLabel={words.scale}
      role="group"
      style={[styles.root, disabled && styles.disabled, style]}
    >
      <View
        onLayout={rememberWidth}
        style={{ height: pileRoom + PAN_HEIGHT + PAN_TRAVEL }}
      >
        <ScaleDrawing tip={tip} />
        <Plate down={readPanDown(tip, 'start')} side="start" />
        <Plate down={readPanDown(tip, 'end')} side="end" />

        {namedWeights.map(function showWeight({ key, weight }) {
          const amount = formatWeight(readWeight(weight))
          const otherSide = pickOtherSide(weight.side)

          return (
            <WeightBlock
              amount={amount}
              disabled={disabled}
              fallsIn={firstKeys.includes(key) == false}
              height={readBlockHeight(weight)}
              key={key}
              label={weight.label}
              onAirChange={function handleAirChange(isInAir) {
                changeAir(key, isInAir)
              }}
              onMove={function handleMove(side) {
                putOnSide(key, side)
              }}
              side={weight.side}
              spokenName={words.block({
                label: weight.label,
                amount,
                sideName: readSideName(weight.side),
                otherSideName: readSideName(otherSide),
              })}
              stageWidth={stageWidth}
              standsAt={standsAt.get(key) ?? 0}
              tip={tip}
            />
          )
        })}
      </View>

      <View style={styles.table} />

      <View style={styles.captions}>
        <SideCaption label={startLabel} total={formatWeight(totals.start)} />
        <SideCaption label={endLabel} total={formatWeight(totals.end)} />
      </View>

      <Text accessibilityLiveRegion="polite" style={styles.outcome}>
        {outcome}
      </Text>
    </View>
  )
}

function Plate({ side, down }: { side: ScaleSide; down: number }) {
  const styles = useStyles(createStyles)

  return (
    <View
      style={[
        styles.plate,
        side == 'end' && styles.endPlate,
        { transform: [{ translateY: down }] },
      ]}
    />
  )
}

function SideCaption({ label, total }: SideCaptionProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.caption}>
      <Text numberOfLines={1} style={styles.total}>
        {total}
      </Text>
      <Text numberOfLines={2} style={styles.sideName}>
        {label}
      </Text>
    </View>
  )
}

// Browsers and Android read the changed words by themselves. An iPhone does not.
function useSpokenOutcomeOnIphone(outcome: string) {
  const spokenOutcome = useRef(outcome)

  useEffect(
    function speakNewOutcome() {
      if (Platform.OS != 'ios' || spokenOutcome.current == outcome) {
        return
      }

      spokenOutcome.current = outcome
      AccessibilityInfo.announceForAccessibility(outcome)
    },
    [outcome],
  )
}

// A heavy beam on a sharp edge: it is slow, and it swings a few times before it
// rests.
function useBeam(goal: number): number {
  const beam = useMovingPose<Spring>({
    restingPose: { at: goal, speed: 0 },
    movePose: function swing({ pose, seconds }) {
      return moveSpring({
        spring: pose,
        goal,
        stiffness: 95,
        damping: 0.24,
        seconds,
      })
    },
    isStill: function isAtRest(pose) {
      return isSpringStill(pose, goal)
    },
  })

  return beam.at
}

const NO_WEIGHTS: readonly ScaleWeight[] = []
const WIDTH_BEFORE_MEASURING = 320
const LEAST_PILE_ROOM = 92
// The two pixels between two blocks are in it, so the block itself is 44.
const LOWEST_BLOCK = 46
const MORE_FOR_THE_HEAVIEST = 12

function sum(amounts: readonly number[]): number {
  let total = 0

  for (const amount of amounts) {
    total += amount
  }

  return total
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      width: '100%',
      maxWidth: 420,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    plate: {
      position: 'absolute',
      start: '1%',
      bottom: PAN_HEIGHT - PLATE_THICKNESS,
      width: '48%',
      height: PLATE_THICKNESS,
      borderBottomStartRadius: PLATE_THICKNESS,
      borderBottomEndRadius: PLATE_THICKNESS,
      borderTopStartRadius: 2,
      borderTopEndRadius: 2,
      backgroundColor: design.switchTrack,
      boxShadow:
        'inset 0 1px 0 rgba(255, 255, 255, 0.5), inset 0 -2px 0 rgba(0, 0, 0, 0.16), 0 3px 6px rgba(0, 0, 0, 0.1)',
      pointerEvents: 'none',
    },
    endPlate: {
      start: '51%',
    },
    table: {
      height: 1,
      backgroundColor: design.border,
    },
    captions: {
      flexDirection: 'row',
      paddingTop: 12,
    },
    caption: {
      width: '50%',
      alignItems: 'center',
      gap: 2,
      paddingHorizontal: 8,
    },
    total: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
      textAlign: 'center',
    },
    sideName: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      textAlign: 'center',
    },
    outcome: {
      marginTop: 16,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 20,
      textAlign: 'center',
    },
  })

  return styles
}

const PLATE_THICKNESS = 8

prepareStyles(createStyles)
