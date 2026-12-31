import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../../buttons/button/button'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import { Announcement } from '../../device/announcement'
import { KEEP_FINGER } from '../../device/keep-finger'
import { neverScrolls } from '../../device/web-touches'
import { useMovingPose } from '../../hooks/use-moving-pose'
import { useOwnValue } from '../../hooks/use-own-value'
import { useTellWhileLifted } from '../../hooks/use-tell-while-lifted'
import { useWords } from '../../hooks/use-words'
import { FallingFlakes, useFlakes } from '../scratch-card/flakes'
import {
  findScratchedCells,
  readScratchedShare,
  type ScratchPoint,
} from '../scratch-card/grid'
import { FROST_SIZE } from './ferns'
import { Frost, ICE, RUB_WIDTH } from './frost'
import { type FrostPose, moveFrost } from './rules'

const englishWords = {
  freeze: 'Freeze card',
  thaw: 'Unfreeze card',
  // Only heard, with a screen reader.
  frozen: 'Frozen',
  thawed: 'No longer frozen',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    frozenCard: typeof englishWords
  }
}

// React Native's types leave out inert, which keeps the keyboard out. React
// Native Web gives it to the browser.
declare module 'react-native' {
  interface ViewProps {
    inert?: boolean
  }
}

interface FrozenCardProps {
  // The card itself. The frost has its size.
  children: ReactNode
  // What a screen reader says for the card, such as the end of its number.
  label: string
  frozen?: boolean
  defaultFrozen?: boolean
  onFrozenChange?: (frozen: boolean) => void
  // An iPhone scrolls the page along with the finger. Only the app can stop it.
  onLiftedChange?: (lifted: boolean) => void
  // The share of the frost that has to be rubbed away, from 0 to 1.
  thawAt?: number
  freezeLabel?: string
  thawLabel?: string
  // How round the corners of the card are, so no frost hangs over them.
  cornerRadius?: number
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export function FrozenCard({
  children,
  label,
  frozen,
  defaultFrozen = false,
  onFrozenChange,
  onLiftedChange,
  thawAt = 0.5,
  freezeLabel,
  thawLabel,
  cornerRadius,
  disabled = false,
  style,
}: FrozenCardProps) {
  const words = useWords('frozenCard', englishWords, {
    freeze: freezeLabel,
    thaw: thawLabel,
  })
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const { flakes, dropFlake } = useFlakes()

  const [isFrozen, setIsFrozen] = useOwnValue(
    frozen,
    defaultFrozen,
    onFrozenChange,
  )
  const [isRubbing, setIsRubbing] = useState(false)
  const [rubbed, setRubbed] = useState('')
  const [announcement, setAnnouncement] = useState('')

  const cardSize = useRef({ width: 1, height: 1 })
  const lastPoint = useRef<ScratchPoint>({ x: 0, y: 0 })
  const rubbedCells = useRef(new Set<number>())

  const [wasFrozen, setWasFrozen] = useState(isFrozen)
  const goal: FrostPose = {
    growth: Number(isFrozen),
    rub: Number(isRubbing),
  }

  const pose = useMovingPose<FrostPose>({
    restingPose: goal,
    movePose({ pose: currentPose, seconds }) {
      return moveFrost({ pose: currentPose, goal, seconds })
    },
    isStill(currentPose) {
      return currentPose.growth == goal.growth && currentPose.rub == goal.rub
    },
  })

  const isFrozenOver = pose.rub == 0 && isRubbing == false

  const isFreshlyFrozen = wasFrozen == false && isFrozen

  if (wasFrozen != isFrozen) {
    setWasFrozen(isFrozen)
  }

  if ((isFrozenOver || isFreshlyFrozen) && rubbed != '') {
    setRubbed('')
  }

  useEffect(
    function forgetRubbedCells() {
      if (isFrozenOver) {
        rubbedCells.current.clear()
      }
    },
    [isFrozenOver],
  )

  // New frost has no traces yet, also when the old ones had no time to go.
  useEffect(
    function startWithoutTraces() {
      if (isFrozen) {
        rubbedCells.current.clear()
      }
    },
    [isFrozen],
  )

  useTellWhileLifted(isRubbing, onLiftedChange)

  function changeFrozen(nextFrozen: boolean) {
    setIsFrozen(nextFrozen)

    if (nextFrozen) {
      vibrate('tick')
      setAnnouncement(words.frozen)
      return
    }

    vibrate('success')
    setAnnouncement(words.thawed)
  }

  function toggleFrozen() {
    changeFrozen(isFrozen == false)
  }

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    cardSize.current = { width, height }
  }

  function canRub() {
    return isFrozen && disabled == false
  }

  function keepRubbing() {
    return false
  }

  function readFinger(event: GestureResponderEvent): ScratchPoint {
    const { locationX, locationY } = event.nativeEvent
    const { width, height } = cardSize.current

    return {
      x: Math.round((locationX / width) * FROST_SIZE.width),
      y: Math.round((locationY / height) * FROST_SIZE.height),
    }
  }

  function startRub(event: GestureResponderEvent) {
    const finger = readFinger(event)

    lastPoint.current = finger
    setIsRubbing(true)
    // A line without length is not drawn everywhere.
    addToRubbed(`M${finger.x} ${finger.y}l0.1 0`)
    rubTo(finger)

    return KEEP_FINGER
  }

  function growRub(event: GestureResponderEvent) {
    // A second finger, or the side of the hand, would pull the line away.
    if (event.nativeEvent.touches.length > 1 || isFrozen == false) {
      return
    }

    const finger = readFinger(event)
    const { locationX, locationY } = event.nativeEvent

    addToRubbed(`L${finger.x} ${finger.y}`)
    rubTo(finger)
    dropFlake({ x: locationX, y: locationY })
  }

  function stopRub() {
    setIsRubbing(false)
  }

  function addToRubbed(line: string) {
    setRubbed(function addLine(earlierLines) {
      return `${earlierLines}${line}`
    })
  }

  function rubTo(finger: ScratchPoint) {
    const newCells = findScratchedCells({
      from: lastPoint.current,
      to: finger,
      cardSize: FROST_SIZE,
      coinWidth: RUB_WIDTH,
    })
    const shareBefore = readScratchedShare(rubbedCells.current.size)

    for (const cellNumber of newCells) {
      rubbedCells.current.add(cellNumber)
    }

    const shareNow = readScratchedShare(rubbedCells.current.size)

    lastPoint.current = finger

    if (shareBefore < thawAt && shareNow >= thawAt) {
      changeFrozen(false)
      return
    }

    // Ice gives way in little jerks.
    if (countJerks(shareNow) > countJerks(shareBefore)) {
      vibrate('tick')
    }
  }

  let buttonLabel = words.freeze
  let spokenCard = label

  if (isFrozen) {
    buttonLabel = words.thaw
    spokenCard = `${label}, ${words.frozen}`
  }

  return (
    <View style={[styles.outside, style]}>
      <View>
        <View
          aria-hidden={isFrozen}
          inert={isFrozen}
          onLayout={rememberSize}
          style={disabled && styles.off}
        >
          {children}
        </View>

        <View
          accessibilityLabel={spokenCard}
          accessibilityRole="image"
          accessible={isFrozen}
          aria-hidden={isFrozen == false}
          onResponderGrant={startRub}
          onResponderMove={growRub}
          onResponderRelease={stopRub}
          onResponderTerminate={stopRub}
          onResponderTerminationRequest={keepRubbing}
          onStartShouldSetResponder={canRub}
          style={[
            styles.ice,
            cornerRadius != null && { borderRadius: cornerRadius },
            isFrozen == false && styles.untouchable,
          ]}
        >
          <View style={styles.frost}>
            <Frost pose={pose} rubbed={rubbed} />
          </View>
        </View>

        <FallingFlakes color={ICE} flakes={flakes} />
      </View>

      <Button
        disabled={disabled}
        entrance="none"
        label={buttonLabel}
        onPress={toggleFrozen}
        size="sm"
        variant="outline"
      />

      <Announcement words={announcement} />
    </View>
  )
}

const JERK_COUNT = 9

function countJerks(rubbedShare: number): number {
  return Math.floor(rubbedShare * JERK_COUNT)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      gap: design.dialogGap,
    },
    off: {
      opacity: design.disabledOpacity,
    },
    ice: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      ...neverScrolls,
      userSelect: 'none',
    },
    untouchable: {
      pointerEvents: 'none',
    },
    frost: {
      ...StyleSheet.absoluteFill,
      pointerEvents: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
