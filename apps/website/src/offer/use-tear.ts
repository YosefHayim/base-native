import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Animated, Easing } from 'react-native'
import { readPull, readPullProgress } from 'touchmade/parts/tear-ticket-paper'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'
import { useTimeScale } from 'touchmade/use-reduced-motion'

// whole: nothing is torn. ready: the corner lifts, because the email is right.
// waiting: half torn, until the answer is here. loose: the stub is off.
export type TearStage = 'whole' | 'ready' | 'waiting' | 'loose'

interface TearRequest {
  stage: TearStage
  canTear: boolean
  onTornByHand: () => void
}

interface Grab {
  pageX: number
  pageY: number
  progress: number
}

const FAR_ENOUGH = 0.45
const MOST_BY_HAND = 0.8
const RESISTANCE = 0.25

export function useTear({ stage, canTear, onTornByHand }: TearRequest) {
  const timeScale = useTimeScale()
  const motion = useAnimatedValue(0)
  const [progress, setProgress] = useState(0)
  const [isHeld, setIsHeld] = useState(false)
  const grab = useRef<Grab | null>(null)
  const isLoose = stage == 'loose' && progress == 1

  useEffect(
    function drawEveryStep() {
      const listener = motion.addListener(function showProgress({ value }) {
        setProgress(Math.min(Math.max(value, 0), 1))
      })

      return function stopDrawing() {
        motion.removeListener(listener)
      }
    },
    [motion],
  )

  useEffect(
    function followStage() {
      const { toValue, duration, easing } = describeMove(stage)
      const move = Animated.timing(motion, {
        toValue,
        duration: duration * timeScale,
        easing,
        useNativeDriver: false,
      })

      move.start()

      return function stopMove() {
        move.stop()
      }
    },
    [motion, stage, timeScale],
  )

  function takeStub(event: ReactPointerEvent<HTMLElement>) {
    const isOnControl =
      event.target instanceof Element &&
      event.target.closest('input, button, a, [role="button"]') != null

    if (isOnControl || stage == 'waiting' || stage == 'loose') {
      return
    }

    motion.stopAnimation()
    event.currentTarget.setPointerCapture(event.pointerId)
    grab.current = { pageX: event.pageX, pageY: event.pageY, progress }
    setIsHeld(true)
  }

  function pullStub(event: ReactPointerEvent<HTMLElement>) {
    if (grab.current == null) {
      return
    }

    const pull = readPull({
      movedRight: event.pageX - grab.current.pageX,
      movedDown: event.pageY - grab.current.pageY,
      isSideBySide: false,
      isRightToLeft: false,
    })
    let pulled = readPullProgress(pull)

    // Without an email the paper holds.
    if (canTear == false) {
      pulled = pulled * RESISTANCE
    }

    motion.setValue(Math.min(grab.current.progress + pulled, MOST_BY_HAND))
  }

  function letGo() {
    if (grab.current == null) {
      return
    }

    const pulledBy = progress - grab.current.progress

    grab.current = null
    setIsHeld(false)

    const wasMeant =
      progress >= FAR_ENOUGH || (canTear == false && pulledBy > 0.12)

    if (wasMeant) {
      onTornByHand()
    }

    if (canTear && wasMeant) {
      return
    }

    const { toValue, easing } = describeMove(stage)

    Animated.timing(motion, {
      toValue,
      duration: 420 * timeScale,
      easing,
      useNativeDriver: false,
    }).start()
  }

  return { progress, isLoose, isHeld, takeStub, pullStub, letGo }
}

function describeMove(stage: TearStage) {
  switch (stage) {
    case 'whole':
      return { toValue: 0, duration: 460, easing: Easing.out(Easing.cubic) }

    case 'ready':
      return {
        toValue: 0.14,
        duration: 420,
        easing: Easing.out(Easing.back(3)),
      }

    case 'waiting':
      return { toValue: 0.7, duration: 1500, easing: Easing.out(Easing.cubic) }

    case 'loose':
      return { toValue: 1, duration: 240, easing: Easing.in(Easing.quad) }
  }
}
