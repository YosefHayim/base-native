import { useEffect, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { G, Path, Rect } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { glideEase, listZeros, mixAmounts, useGlide } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { CrossFade } from '../motion/cross-fade'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Badge } from '../words-and-labels/badge'
import { Text } from '../words-and-labels/text'
import type { FormatValue } from './chart-reading'
import {
  type FunnelStep,
  findBiggestDrop,
  type MeasuredStep,
  measureSteps,
  writeNeckPath,
  writeShare,
} from './funnel-chart-steps'

export type { FunnelStep } from './funnel-chart-steps'

interface FunnelChartProps {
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

interface FunnelBodyProps {
  steps: readonly MeasuredStep[]
}

interface StepDetailsProps {
  step: MeasuredStep
  formatValue: FormatValue
  words: FunnelStepWords
  isBiggestDrop: boolean
}

interface FunnelStepWords {
  ofFirst: string
  ofBefore: string
  lost: string
  biggestDrop: string
}

interface FigureProps {
  figure: string
  label: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    funnelChart: FunnelChartWords
  }
}

interface FunnelChartWords {
  ofEveryone: string
  ofStepBefore: string
  leftBeforeThis: string
  biggestDrop: string
}

const englishWords = {
  ofEveryone: 'of everyone',
  ofStepBefore: 'of the step before',
  leftBeforeThis: 'left before this',
  biggestDrop: 'Biggest drop',
}

export function FunnelChart({
  label,
  steps,
  value,
  defaultValue,
  onValueChange,
  formatValue = String,
  words: passedWords,
  style,
  entrance,
}: FunnelChartProps) {
  const styles = useStyles(createStyles)
  const [wantedName, changeWantedName] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const measuredSteps = measureSteps(steps)
  const biggestDrop = findBiggestDrop(measuredSteps)
  const shownStep = pickShownStep()
  const words = useWords('funnelChart', englishWords, passedWords)

  // Nobody has to look for the weak spot: it is open from the start.
  function pickShownStep() {
    const wantedStep = measuredSteps.find(function isWanted(step) {
      return step.name == wantedName
    })

    return wantedStep ?? biggestDrop ?? measuredSteps[0]
  }

  if (shownStep == null) {
    return null
  }

  const shownIndex = measuredSteps.indexOf(shownStep)

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View accessibilityLabel={label} role="group">
        <ChosenPlate index={shownIndex} />

        <View style={styles.body}>
          <FunnelBody steps={measuredSteps} />
        </View>

        {measuredSteps.map(function showStep(step) {
          const isShown = step == shownStep
          const amount = formatValue(step.amount)
          let spokenStep = `${step.name}, ${amount}`

          if (step.shareOfBefore != null) {
            const share = writeShare(step.shareOfBefore)

            spokenStep = `${spokenStep}, ${share} ${words.ofStepBefore}`
          }

          function chooseStep() {
            changeWantedName(step.name)
          }

          return (
            <View key={step.name}>
              {step.shareOfBefore != null && (
                <View style={styles.gap}>
                  <View style={styles.gapMiddle}>
                    <Text
                      aria-hidden={true}
                      style={[
                        styles.share,
                        step == biggestDrop && styles.biggestShare,
                      ]}
                    >
                      {writeShare(step.shareOfBefore)}
                    </Text>
                  </View>
                </View>
              )}

              <Pressable
                accessibilityLabel={spokenStep}
                accessibilityRole="button"
                aria-selected={isShown}
                aria-pressed={isShown}
                hitSlop={STEP_TOUCH_MARGIN}
                onPress={chooseStep}
                style={styles.step}
              >
                <View style={styles.words}>
                  <Text numberOfLines={1} style={styles.name}>
                    {step.name}
                  </Text>
                  <Text numberOfLines={1} style={styles.amount}>
                    {amount}
                  </Text>
                </View>
              </Pressable>
            </View>
          )
        })}
      </View>

      <View accessibilityLiveRegion="polite" style={styles.detailsFrame}>
        <CrossFade name={`${shownStep.name} ${shownStep.amount}`}>
          <StepDetails
            formatValue={formatValue}
            isBiggestDrop={shownStep == biggestDrop}
            words={{
              ofFirst: words.ofEveryone,
              ofBefore: words.ofStepBefore,
              lost: words.leftBeforeThis,
              biggestDrop: words.biggestDrop,
            }}
            step={shownStep}
          />
        </CrossFade>
      </View>
    </Entrance>
  )
}

interface ChosenPlateProps {
  index: number
}

function ChosenPlate({ index }: ChosenPlateProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const top = index * (STEP_HEIGHT + GAP_HEIGHT)
  const shift = useAnimatedValue(top)

  useEffect(
    function glideToStep() {
      const gliding = Animated.timing(shift, {
        toValue: top,
        duration: PLATE_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      gliding.start()
    },
    [shift, top, timeScale],
  )

  return (
    <Animated.View
      aria-hidden={true}
      style={[styles.plate, { transform: [{ translateY: shift }] }]}
    />
  )
}

function FunnelBody({ steps }: FunnelBodyProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [width, setWidth] = useState(0)
  const targetShares = steps.map(function readShareOfFirst(step) {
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

  const bands = shares.map(function placeBand(share, index) {
    const top = index * (STEP_HEIGHT + GAP_HEIGHT) + BAND_INSET

    return {
      name: `band-${index}`,
      top,
      bottom: top + BAND_HEIGHT,
      width: Math.max(THINNEST_BAND, share * width),
    }
  })

  const height = steps.length * (STEP_HEIGHT + GAP_HEIGHT) - GAP_HEIGHT

  return (
    <View aria-hidden={true} onLayout={measureWidth} style={styles.drawing}>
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
                      top: band.bottom - BAND_CORNER,
                      bottom: nextBand.top + BAND_CORNER,
                      topWidth: band.width,
                      bottomWidth: nextBand.width,
                    })}
                    fill={design.primaryInk}
                    fillOpacity={NECK_STRENGTH}
                  />
                )}

                <Rect
                  fill={design.primaryInk}
                  height={BAND_HEIGHT}
                  rx={Math.min(BAND_CORNER, band.width / 2)}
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

function StepDetails({
  step,
  formatValue,
  words,
  isBiggestDrop,
}: StepDetailsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.details}>
      <View style={styles.detailsHeading}>
        <Text numberOfLines={1} style={styles.detailsName}>
          {step.name}
        </Text>

        {isBiggestDrop && (
          <Badge entrance="none" variant="outline">
            {words.biggestDrop}
          </Badge>
        )}
      </View>

      <View style={styles.figures}>
        <Figure figure={writeShare(step.shareOfFirst)} label={words.ofFirst} />

        {step.shareOfBefore != null && (
          <Figure
            figure={writeShare(step.shareOfBefore)}
            label={words.ofBefore}
          />
        )}

        {step.shareOfBefore != null && (
          <Figure figure={formatValue(step.lostBefore)} label={words.lost} />
        )}
      </View>
    </View>
  )
}

function Figure({ figure, label }: FigureProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.figureColumn}>
      <Text numberOfLines={1} style={styles.figure}>
        {figure}
      </Text>
      <Text style={styles.figureLabel}>{label}</Text>
    </View>
  )
}

const STEP_HEIGHT = 48
const GAP_HEIGHT = 22
const BAND_INSET = 4
const BAND_HEIGHT = STEP_HEIGHT - BAND_INSET * 2
const BAND_CORNER = 5
// A step that nobody reached is still there.
const THINNEST_BAND = 2
const NECK_STRENGTH = 0.14
const PLATE_MILLISECONDS = 260
const STEP_TOUCH_MARGIN = { top: 6, bottom: 6 }
const WORDS_WIDTH = '36%'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 16,
    },
    plate: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      height: STEP_HEIGHT,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    body: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: WORDS_WIDTH,
      end: 0,
      paddingEnd: BAND_INSET,
      pointerEvents: 'none',
    },
    drawing: {
      width: '100%',
      height: '100%',
    },
    step: {
      height: STEP_HEIGHT,
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    words: {
      width: WORDS_WIDTH,
      paddingStart: 12,
      paddingEnd: 8,
    },
    name: {
      color: design.mutedForeground,
      fontSize: 12.5,
      lineHeight: 17,
    },
    amount: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 21,
    },
    gap: {
      height: GAP_HEIGHT,
      pointerEvents: 'none',
    },
    gapMiddle: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: WORDS_WIDTH,
      end: 0,
      paddingEnd: BAND_INSET,
      alignItems: 'center',
      justifyContent: 'center',
    },
    share: {
      overflow: 'hidden',
      paddingHorizontal: 6,
      borderRadius: 9,
      backgroundColor: design.background,
      color: design.foreground,
      fontSize: 11.5,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    biggestShare: {
      backgroundColor: design.foreground,
      color: design.background,
    },
    detailsFrame: {
      paddingTop: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: design.border,
    },
    details: {
      gap: 10,
      paddingHorizontal: 12,
    },
    detailsHeading: {
      minHeight: 24,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    detailsName: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    figures: {
      // The first step has fewer words, and must not make the place lower.
      minHeight: 56,
      flexDirection: 'row',
      gap: 12,
    },
    figureColumn: {
      flex: 1,
      minWidth: 0,
    },
    figure: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    figureLabel: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 15,
    },
  })

  return styles
}

prepareStyles(createStyles)
