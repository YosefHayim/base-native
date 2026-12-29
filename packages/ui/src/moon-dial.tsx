import { type ReactNode, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks, useVibration } from './design-provider'
import { readAngleChange, readFingerAngle } from './dial-turn'
import { useLocale } from './locale'
import { MoonDialDrawing } from './moon-dial-drawing'
import type { Hemisphere } from './moon-dial-shadow'
import {
  addDays,
  DAYS_IN_MOON_MONTH,
  findPhaseDay,
  MILLISECONDS_IN_DAY,
  type MoonPhase,
  readDateAfterKey,
  readLitShare,
  readMoonAngle,
  readPhaseOfDay,
} from './moon-dial-sky'
import { isSpringStill, moveSpring, type Spring } from './moving-marker-shape'
import { Text } from './text'
import { useIsInBuiltPage } from './use-is-in-built-page'
import { useMovingPose } from './use-moving-pose'
import { useWords } from './use-words'
import { isSameDay } from './valid-days'
import { neverScrolls } from './web-touches'

export type { Hemisphere } from './moon-dial-shadow'

export type MoonDialSize = 'sm' | 'md' | 'lg'

interface MoonDialWords extends Record<MoonPhase, string> {
  // Only heard, with a screen reader.
  moon: string
  lit: (percent: string) => string
  nextFullMoon: (day: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    moonDial: MoonDialWords
  }
}

const englishWords: MoonDialWords = {
  moon: 'Moon',
  newMoon: 'New moon',
  waxingCrescent: 'Waxing crescent',
  firstQuarter: 'First quarter',
  waxingGibbous: 'Waxing gibbous',
  fullMoon: 'Full moon',
  waningGibbous: 'Waning gibbous',
  lastQuarter: 'Last quarter',
  waningCrescent: 'Waning crescent',
  lit: function writeLit(percent) {
    return `${percent} lit`
  },
  nextFullMoon: function writeNextFullMoon(day) {
    return `Next full moon ${day}`
  },
}

interface MoonDialProps {
  value?: Date
  defaultValue?: Date
  onValueChange?: (date: Date) => void
  hemisphere?: Hemisphere
  size?: MoonDialSize
  locale?: string
  label?: string
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface SeenOnlyProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface BeadDrag {
  centerX: number
  centerY: number
  fingerAngle: number
  startDate: Date
  turnedDays: number
}

export function MoonDial({
  value,
  defaultValue,
  onValueChange,
  hemisphere = 'north',
  size = 'md',
  locale: ownLocale,
  label,
  disabled = false,
  style,
}: MoonDialProps) {
  const words = useWords('moonDial', englishWords, { moon: label })
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const locale = useLocale(ownLocale)
  const isInBuiltPage = useIsInBuiltPage()
  const [ownDate, setOwnDate] = useState(function pickFirstDate() {
    return defaultValue ?? new Date()
  })
  // How many days the finger is away from the day that is chosen.
  const [pulledDays, setPulledDays] = useState(0)
  const drag = useRef<BeadDrag | null>(null)

  const side = SIDES[size]
  const isWaitingForClock =
    isInBuiltPage && value == null && defaultValue == null
  let date = value ?? ownDate

  if (isWaitingForClock) {
    date = DAY_BEFORE_THE_CLOCK
  }

  const moment = readMoment(date, isInBuiltPage)
  const chosenDay = moment / MILLISECONDS_IN_DAY
  const shownDay = useTurningDay(chosenDay + clingToDay(pulledDays))
  const moonAngle = readMoonAngle(shownDay * MILLISECONDS_IN_DAY)

  const phase = readPhaseOfDay(date)
  const litShare = readLitShare(readMoonAngle(moment))
  const fullMoonDay = findPhaseDay({
    from: date,
    direction: 'forward',
    phases: ['fullMoon'],
  })

  const dateWords = date.toLocaleDateString(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const litWords = words.lit(writePercent(litShare))
  const fullMoonWords = words.nextFullMoon(
    fullMoonDay.toLocaleDateString(locale, { day: 'numeric', month: 'long' }),
  )

  function writePercent(share: number): string {
    return share.toLocaleString(locale, {
      style: 'percent',
      maximumFractionDigits: 0,
    })
  }

  function changeDate(nextDate: Date) {
    // An app may store only the day, so the hours don't have to match.
    if (disabled || isSameDay(nextDate, date)) {
      return
    }

    vibrate(pickFeeling(readPhaseOfDay(nextDate)))
    setOwnDate(nextDate)
    onValueChange?.(nextDate)
  }

  function canTakeTouch() {
    return disabled == false
  }

  function grab(event: GestureResponderEvent) {
    const { locationX, locationY, pageX, pageY } = event.nativeEvent
    const across = locationX - side / 2
    const down = locationY - side / 2
    const fingerAngle = readFingerAngle(across, down)
    const isOnRing = Math.hypot(across, down) > (side * SKY_SHARE) / 2
    let turnedDays = 0

    // A press on the ring brings the bead there. A press on the sky holds it.
    if (isOnRing) {
      turnedDays = readDays(readAngleChange(moonAngle, fingerAngle))
    }

    drag.current = {
      centerX: pageX - across,
      centerY: pageY - down,
      fingerAngle,
      startDate: date,
      turnedDays,
    }

    turnTo(drag.current)

    // On Android, a list around it would take the finger away without this.
    return true
  }

  function followFinger(event: GestureResponderEvent) {
    if (drag.current == null) {
      return
    }

    const across = event.nativeEvent.pageX - drag.current.centerX
    const down = event.nativeEvent.pageY - drag.current.centerY
    const fingerAngle = readFingerAngle(across, down)
    const change = readAngleChange(drag.current.fingerAngle, fingerAngle)

    drag.current.fingerAngle = fingerAngle

    // Close to the middle the smallest move is half a turn.
    if (Math.hypot(across, down) < STILL_RADIUS) {
      return
    }

    drag.current.turnedDays += readDays(change)
    turnTo(drag.current)
  }

  function turnTo({ startDate, turnedDays }: BeadDrag) {
    const wholeDays = Math.round(turnedDays)

    setPulledDays(turnedDays - wholeDays)
    changeDate(addDays(startDate, wholeDays))
  }

  function letGo() {
    drag.current = null
    setPulledDays(0)
  }

  function handleKeyDown(event: KeyDownEvent) {
    const nextDate = readDateAfterKey({ key: event.nativeEvent.key, date })

    if (nextDate == null) {
      return
    }

    // These keys would also scroll the page.
    event.preventDefault()
    changeDate(nextDate)
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        changeDate(addDays(date, 1))
        return

      case 'decrement':
        changeDate(addDays(date, -1))
    }
  }

  return (
    <View style={[looks.root, isWaitingForClock && looks.waiting, style]}>
      <View
        accessibilityActions={ADJUST_ACTIONS}
        accessibilityLabel={words.moon}
        accessibilityRole="adjustable"
        accessibilityState={{ disabled }}
        accessibilityValue={{
          min: 0,
          max: Math.round(DAYS_IN_MOON_MONTH),
          now: Math.round(readDays(readMoonAngle(moment))),
          text: `${dateWords}, ${words[phase]}, ${litWords}`,
        }}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onResponderGrant={grab}
        onResponderMove={followFinger}
        onResponderRelease={letGo}
        onResponderTerminate={letGo}
        onResponderTerminationRequest={keepTouch}
        onStartShouldSetResponder={canTakeTouch}
        style={[
          looks.dial,
          { width: side, height: side, borderRadius: side / 2 },
          disabled && looks.disabled,
        ]}
        tabIndex={pickTabIndex(disabled)}
      >
        <View style={looks.drawing}>
          <MoonDialDrawing
            hemisphere={hemisphere}
            moonAngle={moonAngle}
            side={side}
          />
        </View>
      </View>

      <View style={[looks.words, disabled && looks.disabled]}>
        <SeenOnly style={looks.words}>
          <Text numberOfLines={2} style={looks.phase}>
            {words[phase]}
          </Text>
          <Text numberOfLines={2} style={looks.date}>
            {dateWords}
          </Text>
        </SeenOnly>
        <View style={looks.lastLine}>
          <SeenOnly>
            <Text style={looks.line}>{`${litWords} · `}</Text>
          </SeenOnly>
          <Text numberOfLines={2} style={looks.line}>
            {fullMoonWords}
          </Text>
        </View>
      </View>
    </View>
  )
}

// The dial itself says these words, so a screen reader doesn't hear them twice.
function SeenOnly({ children, style }: SeenOnlyProps) {
  return (
    <View
      accessibilityElementsHidden
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={style}
    >
      {children}
    </View>
  )
}

// Counted in days, so the moon passes every true phase on its way.
function useTurningDay(goal: number): number {
  const turningDay = useMovingPose<Spring>({
    restingPose: { at: goal, speed: 0 },
    movePose: function turn({ pose, seconds }) {
      return moveSpring({
        spring: skipFarDays(pose, goal),
        goal,
        stiffness: 420,
        damping: 0.72,
        seconds,
      })
    },
    isStill: function isThere(pose) {
      return isSpringStill(pose, goal)
    },
  })

  return turningDay.at
}

// A date in another year is one turn away and not hundreds of them.
function skipFarDays(day: Spring, goal: number): Spring {
  const daysLeft = goal - day.at

  if (Math.abs(daysLeft) <= MOST_DAYS_TO_TURN) {
    return day
  }

  return { at: goal - Math.sign(daysLeft) * DAYS_IN_MOON_MONTH, speed: 0 }
}

// The bead clings to each day and slips quickly to the next one.
function clingToDay(pulledDays: number): number {
  return 4 * pulledDays ** 3
}

function readDays(angle: number): number {
  return (angle / 360) * DAYS_IN_MOON_MONTH
}

// The page is built in another time zone than the one it is read in. Both then
// draw the moon of the same hour in UTC, and the true one follows at once.
function readMoment(date: Date, isInBuiltPage: boolean): number {
  if (isInBuiltPage == false) {
    return date.getTime()
  }

  return Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    date.getHours(),
    date.getMinutes(),
  )
}

function pickFeeling(phase: MoonPhase) {
  if (phase == 'fullMoon' || phase == 'newMoon') {
    return 'success'
  }

  return 'tick'
}

function pickTabIndex(disabled: boolean) {
  if (disabled) {
    return -1
  }

  return 0
}

function keepTouch() {
  return false
}

const SIDES = { sm: 200, md: 260, lg: 320 }
const SKY_SHARE = 188 / 260
const STILL_RADIUS = 12
const MOST_DAYS_TO_TURN = 60
// Never seen: a page that is built ahead of time doesn't know today.
const DAY_BEFORE_THE_CLOCK = new Date(2026, 0, 3, 12)

const ADJUST_ACTIONS = [{ name: 'increment' }, { name: 'decrement' }]

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    root: {
      alignItems: 'center',
      gap: 20,
    },
    waiting: {
      opacity: 0,
    },
    dial: {
      boxShadow: design.panelShadow,
      cursor: 'pointer',
      ...neverScrolls,
      userSelect: 'none',
    },
    disabled: {
      cursor: 'auto',
      opacity: design.disabledOpacity,
    },
    // Only the dial itself takes touches, so a finger is measured from its edge.
    drawing: {
      pointerEvents: 'none',
    },
    words: {
      alignItems: 'center',
      gap: 4,
    },
    phase: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.4,
      lineHeight: 26,
      textAlign: 'center',
    },
    date: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: 20,
      textAlign: 'center',
    },
    lastLine: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
    },
    line: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
