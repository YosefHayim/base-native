import { useId, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  type PointerEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { AgendaBlock, type AgendaWords, readKeySteps } from './day-agenda-block'
import {
  type EventCarry,
  type EventDrag,
  type EventHandle,
  useAgendaDrag,
} from './day-agenda-drag'
import {
  type AgendaEvent,
  type AgendaTimes,
  agendaFirstLineTop,
  agendaHourHeights,
  changeTimes,
  isInDay,
  isSameTimes,
  keepOrder,
  listHours,
  placeEvents,
  readDay,
  readGutterWidth,
  readPressedTime,
  readSlotEnd,
  writeTime,
} from './day-agenda-places'

export type { AgendaWords } from './day-agenda-block'
export type { AgendaEvent, AgendaVariant } from './day-agenda-places'

export type DayAgendaSize = 'sm' | 'md' | 'lg'

interface DayAgendaProps {
  events?: readonly AgendaEvent[]
  defaultEvents?: readonly AgendaEvent[]
  onEventChange?: (event: AgendaEvent) => void
  onEventPress?: (event: AgendaEvent) => void
  onEmptyPress?: (minute: number) => void
  fromHour?: number
  toHour?: number
  now?: number | undefined
  step?: number
  size?: DayAgendaSize
  formatTime?: (minute: number) => string
  words?: SomeWords<AgendaWords>
  disabled?: boolean
  // For a control that lets events leave the day, such as task-to-hour. The
  // event in its hand is drawn as an open gap, and it hears where the finger is.
  gapId?: string | undefined
  focusedId?: string | undefined
  onEventCarry?: (carry: EventCarry) => void
  style?: StyleProp<ViewStyle>
}

interface EmptySlot {
  minute: number
  isShown: boolean
}

interface EmptyTimeProps {
  slot: EmptySlot
  slotEnd: number
  day: AgendaTimes
  step: number
  minuteHeight: number
  addLabel: string
  timeWords: string
  onSlotChange: (slot: EmptySlot) => void
  onPress: (minute: number) => void
}

interface GutterMark {
  minute: number
  look: 'now' | 'held'
}

const LOWEST_BLOCK = 18
const LABEL_HEIGHT = 16
const NO_EVENTS: readonly AgendaEvent[] = []

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    dayAgenda: AgendaWords
  }
}

const englishWords = {
  add: 'New event',
  // Only heard, with a screen reader.
  keyboardHint: 'The arrow keys move it. With Shift they change its length.',
  end: 'End',
  moveEarlier: 'Move earlier',
  moveLater: 'Move later',
  shorten: 'Make shorter',
  lengthen: 'Make longer',
}

export function DayAgenda({
  events,
  defaultEvents = NO_EVENTS,
  onEventChange,
  onEventPress,
  onEmptyPress,
  fromHour = 8,
  toHour = 18,
  now,
  step = 15,
  size = 'md',
  formatTime = writeTime,
  words: passedWords,
  disabled = false,
  gapId,
  focusedId,
  onEventCarry,
  style,
}: DayAgendaProps) {
  const styles = useStyles(createStyles)
  const hintId = useId()
  const [ownEvents, setOwnEvents] = useState(defaultEvents)
  const [slot, setSlot] = useState({ minute: fromHour * 60, isShown: false })
  const [lastStep, setLastStep] = useState({ id: '', count: 0 })
  const [orderedIds, setOrderedIds] = useState<readonly string[]>([])
  const [news, setNews] = useState('')

  const allLabels = useWords('dayAgenda', englishWords, passedWords)
  const day = readDay(fromHour, toHour)
  const hours = listHours(day)
  const minuteHeight = agendaHourHeights[size] / 60
  const leastMinutes = LOWEST_BLOCK / minuteHeight
  const shownEvents = (events ?? ownEvents).filter(function isShown(event) {
    return isInDay(event, day)
  })

  // Events the app holds can only move when the app hears about it.
  const isChangeable =
    disabled == false && (events == null || onEventChange != null)

  const { drag, gridRef, gridTouches, describeTouches, handleWebClick, letGo } =
    useAgendaDrag({
      events: shownEvents,
      minuteHeight,
      canLift: isChangeable,
      onDrop: changeEvent,
      onPress: pressEvent,
      onCarry: onEventCarry,
    })

  const heldEvent = findEvent(drag?.id)
  const gapEvent = findEvent(gapId)

  const places = placeEvents(shownEvents, leastMinutes)
  const idsByTime = places.map(function readId({ event }) {
    return event.id
  })

  if (gapId == null && idsByTime.join() != orderedIds.join()) {
    setOrderedIds(idsByTime)
  }

  function findEvent(id: string | undefined) {
    return shownEvents.find(function hasId(event) {
      return event.id == id
    })
  }

  function readDraggedTimes(event: AgendaEvent, isSnapped: boolean) {
    if (drag == null || drag.id != event.id || event.id == gapId) {
      return event
    }

    if (isSnapped) {
      return changeTimes(event, { ...drag, step, shortest: step, day })
    }

    return changeTimes(event, { ...drag, step: 0, shortest: step, day })
  }

  function changeEvent(change: EventDrag) {
    const event = findEvent(change.id)

    if (event == null || isChangeable == false) {
      return
    }

    const times = changeTimes(event, { ...change, step, shortest: step, day })

    if (isSameTimes(times, event)) {
      return
    }

    const changedEvent = { ...event, ...times }

    setOwnEvents(function replaceEvent(currentEvents) {
      return currentEvents.map(function pickEvent(currentEvent) {
        if (currentEvent.id == event.id) {
          return changedEvent
        }

        return currentEvent
      })
    })

    setNews(`${event.title}, ${writeTimes(times)}`)
    onEventChange?.(changedEvent)
  }

  function stepEvent({ id, grip }: EventHandle, steps: number) {
    letGo()
    changeEvent({ id, grip, minutes: steps * step })

    // The end keeps its own focus, so only a whole event asks for it back.
    if (grip == 'all') {
      setLastStep({ id, count: lastStep.count + 1 })
    }
  }

  function countSteps(id: string) {
    if (lastStep.id == id) {
      return lastStep.count
    }

    return 0
  }

  function pressEvent(id: string) {
    const event = findEvent(id)

    if (event != null && disabled == false) {
      onEventPress?.(event)
    }
  }

  function pressEmptyTime(minute: number) {
    setSlot({ minute, isShown: false })
    onEmptyPress?.(minute)
  }

  function writeTimes({ from, to }: AgendaTimes) {
    return `${formatTime(from)} – ${formatTime(to)}`
  }

  function readTop(minute: number) {
    return (minute - day.from) * minuteHeight
  }

  // The part of an event outside the shown hours is cut off.
  function readFrame(times: AgendaTimes) {
    const top = readTop(Math.max(times.from, day.from))
    const bottom = readTop(Math.min(times.to, day.to))

    return { top, height: Math.max(bottom - top, LOWEST_BLOCK) }
  }

  const marks = listMarks()

  function listMarks() {
    const shownMarks: GutterMark[] = []

    if (now != null && now >= day.from && now <= day.to) {
      shownMarks.push({ minute: now, look: 'now' })
    }

    if (gapEvent != null) {
      shownMarks.push({ minute: gapEvent.from, look: 'held' })
      return shownMarks
    }

    if (heldEvent != null && drag != null) {
      const times = readDraggedTimes(heldEvent, true)

      shownMarks.push({ minute: pickGripTime(times, drag), look: 'held' })
    }

    if (slot.isShown && drag == null) {
      shownMarks.push({ minute: slot.minute, look: 'held' })
    }

    return shownMarks
  }

  const hourLabels = hours.map(formatTime)
  const gutter = { width: readGutterWidth(hourLabels) }
  const gridHeight = {
    height: readTop(day.to) + agendaFirstLineTop + LABEL_HEIGHT / 2,
  }

  return (
    <View style={[styles.frame, disabled && styles.disabled, style]}>
      <View ref={gridRef} style={gridHeight} {...gridTouches}>
        {hours.map(function drawHour(minute, place) {
          const isCovered = marks.some(function isNear(mark) {
            const distance = Math.abs(mark.minute - minute) * minuteHeight

            return distance < LABEL_HEIGHT
          })

          return (
            <View
              key={minute}
              pointerEvents="none"
              style={[styles.hour, { top: readTop(minute) }]}
            >
              <View style={gutter}>
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={[styles.hourLabel, isCovered && styles.coveredLabel]}
                >
                  {hourLabels[place]}
                </Text>
              </View>
              <View style={styles.hourLine} />
            </View>
          )
        })}

        {marks.map(function drawMark({ minute, look }) {
          return (
            <View
              aria-hidden
              key={look}
              pointerEvents="none"
              style={[styles.hour, { top: readTop(minute) }]}
            >
              <View style={gutter}>
                <Text
                  allowFontScaling={false}
                  numberOfLines={1}
                  style={[styles.mark, look == 'held' && styles.heldMark]}
                >
                  {formatTime(minute)}
                </Text>
              </View>
              {look == 'now' && <View style={styles.nowLine} />}
            </View>
          )
        })}

        <View
          pointerEvents="box-none"
          style={[styles.lanes, { start: gutter.width }]}
        >
          {onEmptyPress != null && disabled == false && (
            <EmptyTime
              addLabel={allLabels.add}
              day={day}
              minuteHeight={minuteHeight}
              onPress={pressEmptyTime}
              onSlotChange={setSlot}
              slot={slot}
              slotEnd={readSlotEnd(slot.minute, shownEvents, day)}
              step={step}
              timeWords={formatTime(slot.minute)}
            />
          )}

          {keepOrder(places, orderedIds).map(function drawEvent({
            event,
            start,
            share,
          }) {
            const times = readDraggedTimes(event, true)
            const frame = readFrame(readDraggedTimes(event, false))

            return (
              <AgendaBlock
                describeTouches={describeTouches}
                endWords={formatTime(times.to)}
                event={event}
                frame={{ ...frame, start, share }}
                heldGrip={pickHeldGrip(drag, event.id)}
                hintId={hintId}
                isChangeable={isChangeable}
                isFocused={event.id == focusedId}
                isGap={event.id == gapId}
                isPast={now != null && event.to <= now}
                isPressable={disabled == false && onEventPress != null}
                key={event.id}
                words={allLabels}
                onCancel={letGo}
                onPress={pressEvent}
                onStep={stepEvent}
                onWebClick={handleWebClick}
                stepCount={countSteps(event.id)}
                startWords={formatTime(times.from)}
                timeWords={writeTimes(times)}
              />
            )
          })}
        </View>
      </View>

      {Platform.OS == 'web' && (
        <Text aria-hidden id={hintId} style={styles.unseen}>
          {allLabels.keyboardHint}
        </Text>
      )}
      <Announcement words={news} />
    </View>
  )
}

// The free time behind the events. A press adds at the finger, and the slot
// that shows where is also the way in for the keyboard and a screen reader.
function EmptyTime({
  slot,
  slotEnd,
  day,
  step,
  minuteHeight,
  addLabel,
  timeWords,
  onSlotChange,
  onPress,
}: EmptyTimeProps) {
  const styles = useStyles(createStyles)
  const slotPlace = {
    top: (slot.minute - day.from) * minuteHeight,
    height: (slotEnd - slot.minute) * minuteHeight - 2,
  }

  function readMinute(locationY: number) {
    return readPressedTime(day.from + locationY / minuteHeight, step, day)
  }

  function handlePress(event: GestureResponderEvent) {
    const minute = readMinute(event.nativeEvent.locationY)

    onPress(minute)
  }

  function followMouse(event: PointerEvent) {
    const { pointerType, offsetY } = event.nativeEvent

    if (pointerType == 'mouse') {
      onSlotChange({ minute: readMinute(offsetY), isShown: true })
    }
  }

  function hideSlot() {
    onSlotChange({ minute: slot.minute, isShown: false })
  }

  function showSlot() {
    onSlotChange({ minute: slot.minute, isShown: true })
  }

  function moveSlot(steps: number) {
    const wanted = slot.minute + steps * step
    const latest = day.to - step
    const minute = Math.max(day.from, Math.min(latest, wanted))

    onSlotChange({ minute, isShown: true })
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent
    const steps = readKeySteps(key)

    if (steps != 0) {
      event.preventDefault()
      moveSlot(steps)
    }

    if (key == 'Enter' || key == ' ') {
      event.preventDefault()
      onPress(slot.minute)
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    switch (event.nativeEvent.actionName) {
      case 'increment':
        moveSlot(1)
        return

      case 'decrement':
        moveSlot(-1)
        return

      case 'activate':
        onPress(slot.minute)
    }
  }

  return (
    <>
      <View
        onPointerLeave={hideSlot}
        onPointerMove={followMouse}
        onResponderRelease={handlePress}
        onStartShouldSetResponder={takeTouch}
        style={styles.emptyTime}
      />

      <View
        accessibilityActions={SLOT_ACTIONS}
        accessibilityLabel={addLabel}
        accessibilityRole="adjustable"
        {...describeSlot(slot.minute, day, timeWords)}
        accessible
        onAccessibilityAction={handleAccessibilityAction}
        onBlur={hideSlot}
        onFocus={showSlot}
        onKeyDown={handleKeyDown}
        pointerEvents="none"
        style={[styles.slot, slotPlace, slot.isShown && styles.shownSlot]}
        tabIndex={0}
      >
        {slot.isShown && (
          <Text allowFontScaling={false} style={styles.slotWords}>
            {addLabel}
          </Text>
        )}
      </View>
    </>
  )
}

const SLOT_ACTIONS = [
  { name: 'increment' },
  { name: 'decrement' },
  { name: 'activate' },
]

function takeTouch() {
  return true
}

function describeSlot(minute: number, day: AgendaTimes, words: string) {
  if (Platform.OS == 'web') {
    return {
      'aria-valuemin': day.from,
      'aria-valuemax': day.to,
      'aria-valuenow': minute,
      'aria-valuetext': words,
    }
  }

  return { 'aria-valuetext': words }
}

function pickGripTime(times: AgendaTimes, { grip }: EventHandle) {
  if (grip == 'end') {
    return times.to
  }

  return times.from
}

function pickHeldGrip(drag: EventDrag | null, id: string) {
  if (drag == null || drag.id != id) {
    return null
  }

  return drag.grip
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    hour: {
      position: 'absolute',
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'center',
      height: LABEL_HEIGHT,
      marginTop: agendaFirstLineTop - LABEL_HEIGHT / 2,
    },
    hourLabel: {
      paddingEnd: 11,
      color: design.mutedForeground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_HEIGHT,
      textAlign: 'right',
    },
    coveredLabel: {
      color: design.transparent,
    },
    hourLine: {
      flex: 1,
      height: 1,
      backgroundColor: design.border,
    },
    mark: {
      alignSelf: 'flex-end',
      marginEnd: 5,
      paddingHorizontal: 5,
      borderRadius: LABEL_HEIGHT / 2,
      overflow: 'hidden',
      backgroundColor: design.primary,
      color: design.primaryForeground,
      fontSize: 11,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: LABEL_HEIGHT,
    },
    heldMark: {
      backgroundColor: design.background,
      color: design.foreground,
    },
    nowLine: {
      flex: 1,
      height: 2,
      marginStart: -5,
      backgroundColor: design.primary,
    },
    lanes: {
      position: 'absolute',
      top: agendaFirstLineTop + 1,
      bottom: LABEL_HEIGHT / 2,
      end: 0,
    },
    emptyTime: {
      ...StyleSheet.absoluteFill,
      cursor: 'pointer',
    },
    slot: {
      position: 'absolute',
      start: 0,
      end: 0,
      justifyContent: 'center',
      paddingHorizontal: 9,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: Math.min(design.radiusMedium, 8),
      borderCurve: 'continuous',
    },
    shownSlot: {
      borderColor: design.border,
      backgroundColor: design.accent,
    },
    // Events fill the lanes from the start, so the end is the free side.
    slotWords: {
      alignSelf: 'flex-end',
      color: design.mutedForeground,
      fontSize: 12.5,
      fontWeight: '500',
    },
    unseen: {
      display: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
