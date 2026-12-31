import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Path, Rect } from 'react-native-svg'

import type { SomeWords } from '../../design/language'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import {
  glideEase,
  listZeros,
  mixAmounts,
  useGlide,
} from '../../hooks/use-glide'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useWords } from '../../hooks/use-words'
import { CrossFade } from '../../motion/cross-fade'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { writeKnownAmount } from '../chart/amounts'
import type { FormatValue } from '../chart/reading'
import {
  type FunnelStep,
  findBiggestDrop,
  type MeasuredStep,
  measureSteps,
  writeNeckPath,
  writeShare,
} from './steps'
import { englishWords, type FunnelChartWords } from './words'

export interface FunnelChartProps {
  label: string
  steps: readonly FunnelStep[]
  // The name of the step whose details are shown.
  value?: string
  defaultValue?: string
  onValueChange?: (stepName: string) => void
  formatValue?: FormatValue
  words?: SomeWords<FunnelChartWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The sizes of the drawing, which the component's file chooses.
export interface FunnelMeasures {
  stepHeight: number
  gapHeight: number
  bandInset: number
  bandCorner: number
  // A step that nobody reached is still there.
  thinnestBand: number
}

export function useFunnelChart(settings: FunnelChartProps) {
  const {
    steps,
    value,
    defaultValue,
    onValueChange,
    formatValue: formatAmount = String,
  } = settings
  const [wantedName, changeWantedName] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const measuredSteps = measureSteps(steps)
  const biggestDrop = findBiggestDrop(measuredSteps)
  const shownStep = pickShownStep()
  const words = useWords('funnelChart', englishWords, settings.words)

  // Nobody has to look for the weak spot: it is open from the start.
  function pickShownStep() {
    const wantedStep = measuredSteps.find(function isWanted(step) {
      return step.name == wantedName
    })

    return wantedStep ?? biggestDrop ?? measuredSteps[0]
  }

  function formatValue(amount: number) {
    return writeKnownAmount(amount, formatAmount)
  }

  return {
    steps: measuredSteps,
    biggestDrop,
    shownStep,
    words,
    formatValue,
    chooseStep: changeWantedName,
  }
}

export type FunnelChartState = ReturnType<typeof useFunnelChart>

// The whole row of a step is its button.
export function FunnelStepPress({
  funnel,
  step,
  touchMargin,
  style,
  children,
}: {
  funnel: FunnelChartState
  step: MeasuredStep
  touchMargin: { top: number; bottom: number }
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  const isShown = step == funnel.shownStep
  let spokenStep = `${step.name}, ${funnel.formatValue(step.amount)}`

  if (step.shareOfBefore != null) {
    const share = writeShare(step.shareOfBefore)

    spokenStep = `${spokenStep}, ${share} ${funnel.words.ofStepBefore}`
  }

  return (
    <Pressable
      accessibilityLabel={spokenStep}
      accessibilityRole="button"
      aria-selected={isShown}
      aria-pressed={isShown}
      hitSlop={touchMargin}
      onPress={function chooseStep() {
        funnel.chooseStep(step.name)
      }}
      style={style}
    >
      {children}
    </Pressable>
  )
}

// The details fade over to the next step, and a screen reader is told.
export function FunnelDetails({
  step,
  style,
  children,
}: {
  step: MeasuredStep
  style: StyleProp<ViewStyle>
  children: ReactNode
}) {
  return (
    <View accessibilityLiveRegion="polite" style={style}>
      <CrossFade name={`${step.name} ${step.amount}`}>{children}</CrossFade>
    </View>
  )
}

// The plate behind the chosen step glides to it.
export function FunnelPlate({
  funnel,
  measures,
  milliseconds,
  style,
}: {
  funnel: FunnelChartState
  measures: FunnelMeasures
  milliseconds: number
  style: StyleProp<ViewStyle>
}) {
  const index = funnel.steps.findIndex(function isShown(step) {
    return step == funnel.shownStep
  })
  const timeScale = useTimeScale()
  const top = index * (measures.stepHeight + measures.gapHeight)
  const shift = useAnimatedValue(top)

  useEffect(
    function glideToStep() {
      const gliding = Animated.timing(shift, {
        toValue: top,
        duration: milliseconds * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      gliding.start()
    },
    [shift, top, timeScale, milliseconds],
  )

  return (
    <Animated.View
      aria-hidden={true}
      style={[style, { transform: [{ translateY: shift }] }]}
    />
  )
}

// One band per step, as wide as its share, joined by soft necks.
export function FunnelBands({
  funnel,
  measures,
  color,
  neckStrength,
  style,
}: {
  funnel: FunnelChartState
  measures: FunnelMeasures
  color: string
  neckStrength: number
  style: StyleProp<ViewStyle>
}) {
  const { stepHeight, gapHeight, bandInset, bandCorner } = measures
  const [width, setWidth] = useState(0)
  const targetShares = funnel.steps.map(function readShareOfFirst(step) {
    // A step that nobody counted has no band.
    if (Number.isFinite(step.shareOfFirst) == false) {
      return 0
    }

    return Math.min(1, step.shareOfFirst)
  })

  const shares = useGlide({
    start: listZeros(targetShares),
    target: targetShares,
    mix: mixAmounts,
  })

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  const bandHeight = stepHeight - bandInset * 2
  const bands = shares.map(function placeBand(share, index) {
    const top = index * (stepHeight + gapHeight) + bandInset

    return {
      name: `band-${index}`,
      top,
      bottom: top + bandHeight,
      width: Math.max(measures.thinnestBand, share * width),
    }
  })

  const height = funnel.steps.length * (stepHeight + gapHeight) - gapHeight

  return (
    <View aria-hidden={true} onLayout={measureWidth} style={style}>
      {width > 0 && (
        <Svg height={height} width={width}>
          {bands.map(function showBand(band, index) {
            const nextBand = bands[index + 1]

            return (
              <G key={band.name}>
                {nextBand != null && (
                  <Path
                    d={writeNeckPath({
                      center: width / 2,
                      top: band.bottom - bandCorner,
                      bottom: nextBand.top + bandCorner,
                      topWidth: band.width,
                      bottomWidth: nextBand.width,
                    })}
                    fill={color}
                    fillOpacity={neckStrength}
                  />
                )}

                <Rect
                  fill={color}
                  height={bandHeight}
                  rx={Math.min(bandCorner, band.width / 2)}
                  width={band.width}
                  x={(width - band.width) / 2}
                  y={band.top}
                />
              </G>
            )
          })}
        </Svg>
      )}
    </View>
  )
}
