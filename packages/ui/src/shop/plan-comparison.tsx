import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { Toggle } from '../buttons/toggle'
import { useIsRightToLeft } from '../charts/chart-axis'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { glideEase } from '../hooks/use-glide'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { CheckMark } from '../icons/check-mark'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  isDifferent,
  measureColumns,
  type PlanFeature,
  type PlanValue,
  scrollToColumn,
} from './plan-comparison-rules'

export type { PlanFeature, PlanValue } from './plan-comparison-rules'

// React Native's styles leave out scroll snapping. React Native Web gives it to
// the browser, so a swipe rests on whole plans there too.
declare module 'react-native' {
  interface ViewStyle {
    scrollSnapType?: 'x mandatory'
    scrollSnapAlign?: 'start'
  }
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    planComparison: PlanComparisonWords
  }
}

interface PlanComparisonWords {
  onlyDifferences: string
  included: string
  notIncluded: string
}

const englishWords = {
  onlyDifferences: 'Only differences',
  // Only heard, with a screen reader.
  included: 'Included',
  notIncluded: 'Not included',
}

export interface ComparedPlan {
  name: string
  price: string
  note?: string
}

interface PlanComparisonProps {
  label: string
  plans: readonly ComparedPlan[]
  features: readonly PlanFeature[]
  // The name of the chosen plan.
  value?: string
  defaultValue?: string
  onValueChange?: (planName: string) => void
  defaultDifferencesOnly?: boolean
  differencesLabel?: string
  includedLabel?: string
  missingLabel?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface FoldingRowProps {
  children: ReactNode
  open: boolean
  height: number
}

interface PlanHeadProps {
  plan: ComparedPlan
  chosen: boolean
  width: number
  onPress: () => void
}

interface PlanMarkProps {
  planValue: PlanValue
}

interface PlanCellProps extends PlanMarkProps {
  spokenValue: string
  width: number
}

interface ChosenPlateProps {
  planIndex: number
  planWidth: number
}

export function PlanComparison({
  label,
  plans,
  features,
  value,
  defaultValue,
  onValueChange,
  defaultDifferencesOnly = false,
  differencesLabel,
  includedLabel,
  missingLabel,
  style,
  entrance,
}: PlanComparisonProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('planComparison', englishWords, {
    onlyDifferences: differencesLabel,
    included: includedLabel,
    notIncluded: missingLabel,
  })
  const { fontScale } = useWindowDimensions()
  const isMotionReduced = useReducedMotion()
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null)
  const scrolled = useRef(0)
  const [firstPlanInView, setFirstPlanInView] = useState(0)
  const [width, setWidth] = useState(0)
  const [storedPlan, setStoredPlan] = useState(defaultValue)
  const [isShort, setIsShort] = useState(defaultDifferencesOnly)

  const chosenName = value ?? storedPlan
  const chosenIndex = plans.findIndex(function isChosen(plan) {
    return plan.name == chosenName
  })

  const [startIndex] = useState(chosenIndex)
  const isRightToLeft = useIsRightToLeft()
  let scrollSide = 1

  // A browser counts the other way when people read from the right.
  if (isRightToLeft && Platform.OS == 'web') {
    scrollSide = -1
  }

  // The words are on the page from the start, and seen once they have a place.
  const isMeasured = width > 0
  const columns = measureColumns(width || GUESSED_WIDTH, plans.length)
  const { featureWidth, planWidth, isSwiped } = columns
  const roomWidth = width - featureWidth
  const plansInView = Math.round(roomWidth / planWidth)
  const lastPlanInView = firstPlanInView + plansInView - 1
  const hasMorePlans = isSwiped && lastPlanInView < plans.length - 1
  const headHeight = readHeadHeight(plans) * Math.max(1, fontScale)
  const rowHeight = ROW_HEIGHT * Math.max(1, fontScale)
  const differences = features.filter(isDifferent)

  const canHideRows =
    differences.length > 0 && differences.length < features.length

  function isRowOpen(feature: PlanFeature) {
    return canHideRows == false || isShort == false || isDifferent(feature)
  }

  function measureWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  function rememberScroll({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    scrolled.current = nativeEvent.contentOffset.x * scrollSide
    setFirstPlanInView(Math.round(scrolled.current / planWidth))
  }

  function choosePlan(planName: string, planIndex: number) {
    setStoredPlan(planName)

    if (planName != chosenName) {
      onValueChange?.(planName)
    }

    if (isSwiped) {
      const nextScroll = scrollToColumn({
        planIndex,
        planWidth,
        scrolled: scrolled.current,
        roomWidth,
      })

      scroller.current?.scrollTo({
        x: nextScroll * scrollSide,
        animated: isMotionReduced == false,
      })
    }
  }

  // A chosen plan beyond the edge would look like no choice at all.
  useEffect(
    function startAtChosenPlan() {
      const firstScroll = scrollToColumn({
        planIndex: Math.max(0, startIndex),
        planWidth,
        scrolled: 0,
        roomWidth,
      })

      if (isSwiped && isMeasured) {
        scroller.current?.scrollTo({
          x: firstScroll * scrollSide,
          animated: false,
        })
      }
    },
    [isMeasured, isSwiped, planWidth, roomWidth, scrollSide, startIndex],
  )

  function writeValue(planValue: PlanValue) {
    if (typeof planValue == 'string') {
      return planValue
    }

    if (planValue) {
      return words.included
    }

    return words.notIncluded
  }

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      {canHideRows && (
        <View style={looks.tools}>
          <Toggle
            entrance="none"
            onPressedChange={setIsShort}
            pressed={isShort}
            size="sm"
            variant="outline"
          >
            {words.onlyDifferences}
          </Toggle>
        </View>
      )}

      <View
        accessibilityLabel={label}
        onLayout={measureWidth}
        role="group"
        style={[looks.table, isMeasured == false && looks.unmeasured]}
      >
        <View aria-hidden={true} style={{ width: featureWidth }}>
          <View style={[looks.corner, { height: headHeight }]}>
            {isSwiped &&
              plans.map(function showDot(plan, planIndex) {
                const isInView =
                  planIndex >= firstPlanInView && planIndex <= lastPlanInView

                return (
                  <View
                    key={plan.name}
                    style={[looks.dot, isInView && looks.dotInView]}
                  />
                )
              })}
          </View>

          {features.map(function showName(feature) {
            return (
              <FoldingRow
                height={rowHeight}
                key={feature.name}
                open={isRowOpen(feature)}
              >
                <View style={looks.nameRoom}>
                  <Text numberOfLines={2} style={looks.featureName}>
                    {feature.name}
                  </Text>
                </View>
              </FoldingRow>
            )
          })}
        </View>

        <View style={looks.plans}>
          <ScrollView
            decelerationRate="fast"
            horizontal={true}
            onScroll={rememberScroll}
            ref={scroller}
            scrollEnabled={isSwiped}
            scrollEventThrottle={32}
            showsHorizontalScrollIndicator={false}
            snapToInterval={planWidth}
            style={looks.scroller}
          >
            <View>
              {chosenIndex >= 0 && isMeasured && (
                <ChosenPlate planIndex={chosenIndex} planWidth={planWidth} />
              )}

              <View style={[looks.heads, { height: headHeight }]}>
                {plans.map(function showHead(plan, planIndex) {
                  function chooseThisPlan() {
                    choosePlan(plan.name, planIndex)
                  }

                  return (
                    <PlanHead
                      chosen={plan.name == chosenName}
                      key={plan.name}
                      onPress={chooseThisPlan}
                      plan={plan}
                      width={planWidth}
                    />
                  )
                })}
              </View>

              {features.map(function showValues(feature) {
                return (
                  <FoldingRow
                    height={rowHeight}
                    key={feature.name}
                    open={isRowOpen(feature)}
                  >
                    {plans.map(function showValue(plan, planIndex) {
                      const planValue = feature.values[planIndex] ?? false
                      const writtenValue = writeValue(planValue)

                      return (
                        <PlanCell
                          key={plan.name}
                          planValue={planValue}
                          spokenValue={`${feature.name}, ${plan.name}: ${writtenValue}`}
                          width={planWidth}
                        />
                      )
                    })}
                  </FoldingRow>
                )
              })}
            </View>
          </ScrollView>

          {firstPlanInView > 0 && (
            <View style={[looks.edge, looks.startEdge]} />
          )}
          {hasMorePlans && <View style={[looks.edge, looks.endEdge]} />}
        </View>
      </View>
    </Entrance>
  )
}

// Both halves of a row fold in the same moment, so they look like one.
function FoldingRow({ children, open, height }: FoldingRowProps) {
  const looks = useLooks(describeLooks)
  const timeScale = useTimeScale()
  const [openShare] = useState(function createOpenShare() {
    return new Animated.Value(Number(open))
  })

  useEffect(
    function foldOrUnfold() {
      const folding = Animated.timing(openShare, {
        toValue: Number(open),
        duration: FOLD_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: false,
      })

      folding.start()
    },
    [open, openShare, timeScale],
  )

  return (
    <Animated.View
      aria-hidden={open == false}
      style={[
        looks.row,
        { opacity: openShare, height: Animated.multiply(openShare, height) },
      ]}
    >
      <View style={[looks.rowContent, { height }]}>{children}</View>
    </Animated.View>
  )
}

function ChosenPlate({ planIndex, planWidth }: ChosenPlateProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useIsRightToLeft()
  const timeScale = useTimeScale()
  let shift = planIndex * planWidth

  if (isRightToLeft) {
    shift = -shift
  }

  const [place] = useState(function createPlace() {
    return new Animated.Value(shift)
  })

  useEffect(
    function glideToPlan() {
      const gliding = Animated.timing(place, {
        toValue: shift,
        duration: PLATE_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      gliding.start()
    },
    [place, shift, timeScale],
  )

  return (
    <Animated.View
      aria-hidden={true}
      style={[
        looks.chosenPlate,
        { width: planWidth, transform: [{ translateX: place }] },
      ]}
    />
  )
}

function PlanHead({ plan, chosen, width, onPress }: PlanHeadProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const spokenPlan = [plan.name, plan.price, plan.note]
    .filter(Boolean)
    .join(', ')

  return (
    <Pressable
      accessibilityLabel={spokenPlan}
      accessibilityRole="button"
      accessibilityState={{ selected: chosen }}
      aria-pressed={chosen}
      onPress={onPress}
      style={[looks.head, { width }]}
    >
      <View style={[looks.choice, chosen && looks.chosenChoice]}>
        {chosen && <CheckMark color={design.primaryForeground} />}
      </View>

      <Text numberOfLines={1} style={looks.planName}>
        {plan.name}
      </Text>
      <Text adjustsFontSizeToFit={true} numberOfLines={1} style={looks.price}>
        {plan.price}
      </Text>
      {plan.note != null && (
        <Text numberOfLines={1} style={looks.note}>
          {plan.note}
        </Text>
      )}
    </Pressable>
  )
}

function PlanCell({ planValue, spokenValue, width }: PlanCellProps) {
  const looks = useLooks(describeLooks)

  return (
    <View
      accessibilityLabel={spokenValue}
      accessible={true}
      role="img"
      style={[looks.cell, { width }]}
    >
      <PlanMark planValue={planValue} />
    </View>
  )
}

function PlanMark({ planValue }: PlanMarkProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  if (typeof planValue == 'string') {
    return (
      <Text numberOfLines={2} style={looks.words}>
        {planValue}
      </Text>
    )
  }

  if (planValue) {
    return <CheckMark color={design.primaryInk} />
  }

  return <View style={looks.missing} />
}

const GUESSED_WIDTH = 320
const HEAD_HEIGHT = 120
const ROW_HEIGHT = 48
const FOLD_MILLISECONDS = 260
const PLATE_MILLISECONDS = 280
const CHOICE_SIDE = 20
const NOTE_HEIGHT = 16

function readHeadHeight(plans: readonly ComparedPlan[]): number {
  const hasNote = plans.some(function isExplained(plan) {
    return plan.note != null
  })

  if (hasNote) {
    return HEAD_HEIGHT
  }

  return HEAD_HEIGHT - NOTE_HEIGHT
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      width: '100%',
      gap: 12,
    },
    tools: {
      flexDirection: 'row',
    },
    table: {
      width: '100%',
      flexDirection: 'row',
    },
    unmeasured: {
      opacity: 0,
    },
    plans: {
      flex: 1,
      minWidth: 0,
    },
    corner: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 5,
      paddingBottom: 19,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: design.switchTrack,
    },
    dotInView: {
      backgroundColor: design.foreground,
    },
    scroller: {
      scrollSnapType: 'x mandatory',
    },
    edge: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 1,
      backgroundColor: design.border,
      boxShadow: '0 0 8px rgba(0, 0, 0, 0.18)',
      pointerEvents: 'none',
    },
    startEdge: {
      start: 0,
    },
    endEdge: {
      end: 0,
    },
    chosenPlate: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    heads: {
      flexDirection: 'row',
    },
    head: {
      scrollSnapAlign: 'start',
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingHorizontal: 4,
      paddingBottom: 14,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    choice: {
      width: CHOICE_SIDE,
      height: CHOICE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: CHOICE_SIDE / 2,
    },
    chosenChoice: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    planName: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 19,
    },
    price: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    note: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    row: {
      overflow: 'hidden',
    },
    rowContent: {
      flexDirection: 'row',
      alignItems: 'center',
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: design.border,
    },
    nameRoom: {
      flex: 1,
      paddingEnd: 8,
    },
    featureName: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: 18,
    },
    cell: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 2,
    },
    words: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 17,
      textAlign: 'center',
    },
    missing: {
      width: 10,
      height: 1.5,
      borderRadius: 1,
      backgroundColor: design.mutedForeground,
      opacity: 0.6,
    },
  })

  return looks
}

prepareLooks(describeLooks)
