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
  type ScrollView,
  type StyleProp,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { glideEase } from '../hooks/use-glide'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import {
  isDifferent,
  measureColumns,
  type PlanFeature,
  type PlanValue,
  scrollToColumn,
} from './plan-comparison-rules'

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

export interface PlanComparisonProps {
  label: string
  plans: readonly ComparedPlan[]
  features: readonly PlanFeature[]
  // The name of the chosen plan.
  value?: string
  defaultValue?: string
  onValueChange?: (planName: string) => void
  defaultDifferencesOnly?: boolean
  words?: SomeWords<PlanComparisonWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const GUESSED_WIDTH = 320
const FOLD_MILLISECONDS = 260
const PLATE_MILLISECONDS = 280

// The widths of the columns, the swiping and the chosen plan.
export function usePlanComparison({
  plans,
  features,
  value,
  defaultValue,
  onValueChange,
  defaultDifferencesOnly = false,
  words: passedWords,
}: PlanComparisonProps) {
  const words = useWords('planComparison', englishWords, passedWords)
  const { fontScale } = useWindowDimensions()
  const isMotionReduced = useReducedMotion()
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null)
  const scrolled = useRef(0)
  const [firstPlanInView, setFirstPlanInView] = useState(0)
  const [width, setWidth] = useState(0)
  const [chosenName, setChosenName] = useOwnValue(value, defaultValue)
  const [isShort, setIsShort] = useState(defaultDifferencesOnly)

  const chosenIndex = plans.findIndex(function isChosen(plan) {
    return plan.name == chosenName
  })

  const [startIndex] = useState(chosenIndex)
  const isRightToLeft = useRightToLeft()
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
  const differences = features.filter(isDifferent)

  const canHideRows =
    differences.length > 0 && differences.length < features.length

  function isRowOpen(feature: PlanFeature) {
    return canHideRows == false || isShort == false || isDifferent(feature)
  }

  function isPlanInView(planIndex: number) {
    return planIndex >= firstPlanInView && planIndex <= lastPlanInView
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
    setChosenName(planName)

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

  return {
    words,
    chosenName,
    chosenIndex,
    isShort,
    setIsShort,
    canHideRows,
    isMeasured,
    featureWidth,
    planWidth,
    isSwiped,
    textScale: Math.max(1, fontScale),
    hasPlansBefore: firstPlanInView > 0,
    hasMorePlans: isSwiped && lastPlanInView < plans.length - 1,
    isRowOpen,
    isPlanInView,
    measureWidth,
    choosePlan,
    writeValue,
    scroll: {
      ref: scroller,
      onScroll: rememberScroll,
      scrollEnabled: isSwiped,
      snapToInterval: planWidth,
      decelerationRate: 'fast' as const,
      horizontal: true,
      scrollEventThrottle: 32,
      showsHorizontalScrollIndicator: false,
    },
  }
}

interface PlanTableProps {
  label: string
  onLayout: (event: LayoutChangeEvent) => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function PlanTable({
  label,
  onLayout,
  style,
  children,
}: PlanTableProps) {
  return (
    <View
      accessibilityLabel={label}
      onLayout={onLayout}
      role="group"
      style={style}
    >
      {children}
    </View>
  )
}

interface PlanFoldingRowProps {
  children: ReactNode
  open: boolean
  height: number
  style: StyleProp<ViewStyle>
  contentStyle: StyleProp<ViewStyle>
}

// Both halves of a row fold in the same moment, so they look like one.
export function PlanFoldingRow({
  children,
  open,
  height,
  style,
  contentStyle,
}: PlanFoldingRowProps) {
  const timeScale = useTimeScale()
  const openShare = useAnimatedValue(Number(open))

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
        style,
        { opacity: openShare, height: Animated.multiply(openShare, height) },
      ]}
    >
      <View style={[contentStyle, { height }]}>{children}</View>
    </Animated.View>
  )
}

interface PlanChosenPlateProps {
  planIndex: number
  planWidth: number
  style: StyleProp<ViewStyle>
}

// Glides to the chosen plan.
export function PlanChosenPlate({
  planIndex,
  planWidth,
  style,
}: PlanChosenPlateProps) {
  const isRightToLeft = useRightToLeft()
  const timeScale = useTimeScale()
  let shift = planIndex * planWidth

  if (isRightToLeft) {
    shift = -shift
  }

  const place = useAnimatedValue(shift)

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
      style={[style, { width: planWidth, transform: [{ translateX: place }] }]}
    />
  )
}

interface PlanButtonProps {
  plan: ComparedPlan
  chosen: boolean
  onPress: () => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function PlanButton({
  plan,
  chosen,
  onPress,
  style,
  children,
}: PlanButtonProps) {
  const spokenPlan = [plan.name, plan.price, plan.note]
    .filter(Boolean)
    .join(', ')

  return (
    <Pressable
      accessibilityLabel={spokenPlan}
      accessibilityRole="button"
      aria-selected={chosen}
      aria-pressed={chosen}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

interface PlanValueRoomProps {
  spokenValue: string
  style: StyleProp<ViewStyle>
  children: ReactNode
}

export function PlanValueRoom({
  spokenValue,
  style,
  children,
}: PlanValueRoomProps) {
  return (
    <View
      accessibilityLabel={spokenValue}
      accessible={true}
      role="img"
      style={style}
    >
      {children}
    </View>
  )
}
