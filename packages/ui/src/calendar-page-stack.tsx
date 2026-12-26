import {
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useEffect,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  I18nManager,
  Platform,
  StyleSheet,
  View,
} from 'react-native'

import {
  type CalendarPage,
  type PageMovement,
  readPageMovement,
  writePageKey,
} from './calendar-periods'
import { useDirection } from './direction'
import { canUseNativeDriver } from './native-driver'
import { useReducedMotion } from './use-reduced-motion'

interface CalendarPageStackProps {
  page: CalendarPage
  height: number
  width: number
  showPage: (page: CalendarPage, isShown: boolean) => ReactNode
}

interface PagePose {
  opacity: number
  scale: number
  shift: number
}

interface StackedPage {
  page: CalendarPage
  pageKey: string
  height: number
  startPose: PagePose
  pose: PagePose
}

interface PageStack {
  shown: StackedPage
  leaving: readonly StackedPage[]
}

interface StackPlacement {
  stack: PageStack
  next: StackedPage
  isMotionReduced: boolean
  isRightToLeft: boolean
}

interface PageLayerProps {
  children: ReactNode
  isShown: boolean
  stacked: StackedPage
  updateStack: Dispatch<SetStateAction<PageStack>>
}

const ARRIVE_MILLISECONDS = 240
const LEAVE_MILLISECONDS = 170
const SLIDE_DISTANCE = 28
const NEAR_SCALE = 1.1
const FAR_SCALE = 0.88
const softLanding = Easing.bezier(0.3, 0.3, 0.2, 1)
const restingPose: PagePose = { opacity: 1, scale: 1, shift: 0 }

// Shows one page, and keeps the page before it on screen until it has faded.
export function CalendarPageStack({
  page,
  height,
  width,
  showPage,
}: CalendarPageStackProps) {
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useIsRightToLeft()
  const next: StackedPage = {
    page,
    pageKey: writePageKey(page),
    height,
    startPose: restingPose,
    pose: restingPose,
  }

  const [heldStack, setStack] = useState<PageStack>({
    shown: next,
    leaving: [],
  })

  const stack = placeOnStack({
    stack: heldStack,
    next,
    isMotionReduced,
    isRightToLeft,
  })

  if (stack != heldStack) {
    setStack(stack)
  }

  // One list, so a page that starts to leave stays the same drawing.
  const stackedPages = [...stack.leaving, stack.shown]

  return (
    <View style={{ height, width }}>
      {stackedPages.map(function showLayer(stacked) {
        const isShown = stacked == stack.shown

        return (
          <PageLayer
            isShown={isShown}
            key={stacked.pageKey}
            stacked={stacked}
            updateStack={setStack}
          >
            {showPage(stacked.page, isShown)}
          </PageLayer>
        )
      })}
    </View>
  )
}

function placeOnStack({
  stack,
  next,
  isMotionReduced,
  isRightToLeft,
}: StackPlacement): PageStack {
  const { shown, leaving } = stack

  if (next.pageKey == shown.pageKey) {
    if (next.height == shown.height) {
      return stack
    }

    return { shown: { ...shown, height: next.height }, leaving }
  }

  if (isMotionReduced) {
    return { shown: next, leaving: [] }
  }

  const movement = readPageMovement(shown.page, next.page)
  const poses = pickPoses(movement, isRightToLeft)

  return {
    shown: { ...next, startPose: poses.arriving },
    leaving: [
      ...leaveOut(leaving, next.pageKey),
      { ...shown, pose: poses.leaving },
    ],
  }
}

function leaveOut(
  pages: readonly StackedPage[],
  pageKey: string,
): readonly StackedPage[] {
  return pages.filter(function isOtherPage(stacked) {
    return stacked.pageKey != pageKey
  })
}

function PageLayer({
  children,
  isShown,
  stacked,
  updateStack,
}: PageLayerProps) {
  const isMotionReduced = useReducedMotion()
  const { pageKey, pose } = stacked

  const [values] = useState(function createValues() {
    return {
      opacity: new Animated.Value(stacked.startPose.opacity),
      scale: new Animated.Value(stacked.startPose.scale),
      shift: new Animated.Value(stacked.startPose.shift),
    }
  })

  // Every value goes on from where it is, so a fast second press never jumps.
  useEffect(
    function moveToPose() {
      const { opacity, scale, shift } = values
      let duration = ARRIVE_MILLISECONDS

      if (isShown == false) {
        duration = LEAVE_MILLISECONDS
      }

      if (isMotionReduced) {
        duration = 0
      }

      const timing = {
        duration,
        easing: softLanding,
        useNativeDriver: canUseNativeDriver(),
      }

      const movement = Animated.parallel([
        Animated.timing(opacity, { ...timing, toValue: pose.opacity }),
        Animated.timing(scale, { ...timing, toValue: pose.scale }),
        Animated.timing(shift, { ...timing, toValue: pose.shift }),
      ])

      movement.start(function finish({ finished }) {
        if (finished == false || isShown) {
          return
        }

        updateStack(function removeThisPage({ shown, leaving }) {
          return { shown, leaving: leaveOut(leaving, pageKey) }
        })
      })
    },
    [isMotionReduced, isShown, pageKey, pose, updateStack, values],
  )

  const moving = {
    height: stacked.height,
    opacity: values.opacity,
    transform: [{ translateX: values.shift }, { scale: values.scale }],
  }

  if (isShown) {
    return (
      <View pointerEvents="box-none" style={looks.window}>
        <Animated.View style={moving}>{children}</Animated.View>
      </View>
    )
  }

  return (
    <View
      accessibilityElementsHidden={true}
      aria-hidden={true}
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[looks.window, looks.leavingWindow]}
    >
      <Animated.View style={moving}>{children}</Animated.View>
    </View>
  )
}

// Going out, the page shrinks away and the next one comes from nearer. Going in
// is the opposite, and turning a page slides to the side it came from.
function pickPoses(movement: PageMovement, isRightToLeft: boolean) {
  const far = { opacity: 0, scale: FAR_SCALE, shift: 0 }
  const near = { opacity: 0, scale: NEAR_SCALE, shift: 0 }
  const left = { opacity: 0, scale: 1, shift: -SLIDE_DISTANCE }
  const right = { opacity: 0, scale: 1, shift: SLIDE_DISTANCE }

  if (movement == 'out') {
    return { arriving: near, leaving: far }
  }

  if (movement == 'in') {
    return { arriving: far, leaving: near }
  }

  const goesRight = (movement == 'next') != isRightToLeft

  if (goesRight) {
    return { arriving: right, leaving: left }
  }

  return { arriving: left, leaving: right }
}

// A phone follows its own language, the web follows the DirectionProvider.
export function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

const looks = StyleSheet.create({
  // Wider than the page, so sliding sideways is never cut off.
  window: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: -SLIDE_DISTANCE,
    end: -SLIDE_DISTANCE,
    paddingHorizontal: SLIDE_DISTANCE,
  },
  // A month with six weeks must not fade over what stands below five weeks.
  leavingWindow: {
    overflow: 'hidden',
  },
})
