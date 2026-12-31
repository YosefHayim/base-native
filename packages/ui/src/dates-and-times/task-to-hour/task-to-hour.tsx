import {
  type ComponentRef,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Platform,
  ScrollView,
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
import { Announcement } from '../device/announcement'
import { useBackButton } from '../hooks/use-back-button'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { readFingerOnScreen } from '../lists-and-tables/reorder-list-page'
import { useListScroll } from '../lists-and-tables/reorder-list-scroll'
import { DayAgenda, type DayAgendaSize } from './day-agenda'
import {
  type EventCarry,
  type ScreenBox,
  useAgendaDrag,
} from './day-agenda-drag'
import {
  type AgendaEvent,
  agendaFirstLineTop,
  agendaHourHeights,
  listHours,
  readDay,
  readGutterWidth,
  writeTime,
} from './day-agenda-places'
import { HourChoice } from './task-to-hour-choice'
import { useSlipFlight } from './task-to-hour-flight'
import { TaskList } from './task-to-hour-list'
import {
  type DropZone,
  type FingerPoint,
  findFirstFreeTime,
  fitLength,
  type HourTask,
  listDayEvents,
  listOpenTasks,
  moveBeginning,
  pickBeginning,
  pickDropZone,
  readLandingBox,
} from './task-to-hour-rules'
import { SlipFace, slipSize } from './task-to-hour-slip'
import {
  englishTaskToHourWords,
  type TaskToHourWords,
} from './task-to-hour-words'

export type { HourTask, TaskToHourWords }

interface TaskToHourProps {
  tasks?: readonly HourTask[]
  defaultTasks?: readonly HourTask[]
  onTaskChange?: (task: HourTask) => void
  fromHour?: number
  toHour?: number
  now?: number
  step?: number
  size?: DayAgendaSize
  // With a height the day scrolls in itself, and the list stays in sight.
  dayHeight?: number
  formatTime?: (minute: number) => string
  words?: Partial<TaskToHourWords>
  disabled?: boolean
  // An iPhone scrolls the page around the control along with the finger. Only
  // the app can stop that page.
  onLiftedChange?: (lifted: boolean) => void
  style?: StyleProp<ViewStyle>
}

// The task that is on its way, and where it would land. No hour is the list.
interface Hand {
  id: string
  way: 'carried' | 'chosen' | 'landing'
  from: number | null
}

interface Grab {
  box: ScreenBox
  finger: FingerPoint
  held: FingerPoint
  // The minute under the upper edge of the slip when it was lifted.
  startMinute: number
  // The highest and the lowest place on the screen the finger has been.
  highestY: number
  lowestY: number
  zone: DropZone
  isFolded: boolean
}

const NO_TASKS: readonly HourTask[] = []
const BESIDE_FROM_WIDTH = 520
const NO_BOX: ScreenBox = { left: 0, top: 0, width: 0, height: 0 }

// The flight is measured from the left. A phone that reads from right to left
// swaps left and right. A browser does not, and refuses this style.
const MEASURED_FROM_LEFT = Platform.select<ViewStyle>({
  web: {},
  default: { direction: 'ltr' },
})

export function TaskToHour({
  tasks,
  defaultTasks = NO_TASKS,
  onTaskChange,
  fromHour = 8,
  toHour = 18,
  now,
  step = 15,
  size = 'md',
  dayHeight,
  formatTime = writeTime,
  words: passedWords,
  disabled = false,
  onLiftedChange,
  style,
}: TaskToHourProps) {
  const styles = useStyles(createStyles)
  const words = useWords('taskToHour', englishTaskToHourWords, passedWords)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()

  const [givenTasks, keepTasks] = useOwnValue(tasks, defaultTasks)
  const [storedHand, setHand] = useState<Hand | null>(null)
  const [nextFocusedId, setFocusedId] = useState<string>()
  const [frameWidth, setFrameWidth] = useState(0)
  const [news, setNews] = useState('')

  const frameRef = useRef<ComponentRef<typeof View>>(null)
  const listRef = useRef<ComponentRef<typeof View>>(null)
  const gapRef = useRef<ComponentRef<typeof View>>(null)
  const dayRef = useRef<ComponentRef<typeof View>>(null)
  const agendaRef = useRef<ComponentRef<typeof View>>(null)
  const grab = useRef<Grab | null>(null)

  const openTasks = listOpenTasks(givenTasks)
  const day = readDay(fromHour, toHour)
  const minuteHeight = agendaHourHeights[size] / 60
  const isBeside = frameWidth >= BESIDE_FROM_WIDTH

  // Tasks the app holds can only move when the app hears about it.
  const isChangeable =
    disabled == false && (tasks == null || onTaskChange != null)

  const { flightStyle, layAt, liftFrom, follow, resize, flyTo } =
    useSlipFlight()

  const {
    scrollRef,
    readScroll,
    showRow,
    scrollNearEdge,
    rememberScroll,
    rememberWindowHeight,
  } = useListScroll({
    frameRef: agendaRef,
    scrollsInside: dayHeight != null,
    totalHeight: (day.to - day.from) * minuteHeight + agendaFirstLineTop * 2,
  })

  // Every open task counts as an event here, so one hook carries both kinds. One
  // that gets an hour from the app meanwhile is taken out of the hand.
  const {
    gridRef: trayRef,
    gridTouches: trayTouches,
    describeTouches,
    handleWebClick,
    letGo,
  } = useAgendaDrag({
    events: openTasks.map(function describeInList(task): AgendaEvent {
      return { id: task.id, title: task.title, from: 0, to: task.minutes }
    }),
    minuteHeight,
    canLift: isChangeable,
    onDrop: ignoreDrop,
    onPress: pressTask,
    onCarry: handleCarry,
  })

  const heldTask = givenTasks.find(function isHeld(task) {
    return task.id == storedHand?.id
  })
  const hand = pickHand()
  const isFlying = hand != null && hand.way != 'chosen'
  const isCarried = hand?.way == 'carried'

  // The focus comes back once the task lies in its place.
  const focusedId = pickFocusedId(hand, nextFocusedId)

  // The app took the held task away, or turned everything off.
  if (storedHand != null && hand == null) {
    setHand(null)
  }

  function pickHand() {
    if (heldTask == null || isChangeable == false) {
      return null
    }

    return storedHand
  }

  function findTask(id: string) {
    return givenTasks.find(function isWanted(task) {
      return task.id == id
    })
  }

  // A held task is drawn where it would land. One that came from the day keeps
  // its old place open while it is over the list.
  const dayTasks = givenTasks.map(function showWhereItLands(task): HourTask {
    if (task.id != hand?.id) {
      return task
    }

    return { ...task, from: hand.from ?? readOldHour(task) }
  })
  const dayEvents = listDayEvents(dayTasks, day)

  function readOldHour(task: HourTask) {
    if (hand?.way == 'landing') {
      return null
    }

    return task.from ?? null
  }

  const listedTasks = listTasksOfList()

  function listTasksOfList() {
    return givenTasks.filter(function isListed(task) {
      if (task.id != hand?.id) {
        return task.from == null
      }

      if (hand.way == 'landing') {
        return hand.from == null
      }

      return task.from == null || hand.from == null || hand.way == 'chosen'
    })
  }

  function writeTimes(from: number, minutes: number) {
    const to = from + fitLength(minutes, day)

    return `${formatTime(from)} – ${formatTime(to)}`
  }

  function changeTask(task: HourTask, change: Partial<HourTask>) {
    const changedTask = { ...task, ...change }

    const nextTasks = givenTasks.map(function replaceTask(givenTask) {
      if (givenTask.id == task.id) {
        return changedTask
      }

      return givenTask
    })

    // The app hears of the one task, not of the whole list.
    keepTasks(nextTasks)
    onTaskChange?.(changedTask)
  }

  function stretchTask(event: AgendaEvent) {
    const task = findTask(event.id)

    if (task != null) {
      changeTask(task, { from: event.from, minutes: event.to - event.from })
    }
  }

  // The hour is told at once, and the slip flies there meanwhile.
  function land(task: HourTask, from: number | null) {
    const oldHour = task.from ?? null

    setHand({ id: task.id, way: 'landing', from })

    if (from == oldHour) {
      return
    }

    changeTask(task, { from })

    if (from == null) {
      setNews(words.backInList(task.title))
      return
    }

    setNews(`${task.title}, ${writeTimes(from, task.minutes)}`)
  }

  function handleCarry({ id, phase, pageX, pageY, box }: EventCarry) {
    const task = findTask(id)

    if (task == null) {
      return
    }

    const finger = {
      x: pageX,
      y: readFingerOnScreen(frameRef.current, pageY),
    }

    if (phase == 'lifted') {
      startCarrying(task, finger, box ?? NO_BOX)
      return
    }

    // The carrying is over already, for example by the back button.
    if (grab.current == null) {
      return
    }

    switch (phase) {
      case 'moved':
        carryTo(task, finger)
        return

      case 'dropped':
        carryTo(task, finger)
        land(task, readLanding(task, finger).from)
        grab.current = null
        return

      case 'stopped':
        flyBack(task)
    }
  }

  function flyBack(task: HourTask) {
    grab.current = null
    setHand({ id: task.id, way: 'landing', from: task.from ?? null })
  }

  function cancelChoice() {
    setFocusedId(hand?.id)
    setHand(null)
  }

  function goBack() {
    if (isCarried && heldTask != null) {
      flyBack(heldTask)
      return
    }

    cancelChoice()
  }

  function startCarrying(task: HourTask, finger: FingerPoint, box: ScreenBox) {
    const held = { x: finger.x - box.left, y: finger.y - box.top }

    grab.current = {
      box,
      finger,
      held,
      startMinute: readMinute(box.top - readBox(agendaRef.current).top),
      highestY: finger.y,
      lowestY: finger.y,
      zone: 'nowhere',
      isFolded: false,
    }

    setFocusedId(undefined)
    liftFrom(readInFrame(box), readInFrame(finger))
    setHand({ id: task.id, way: 'carried', from: task.from ?? null })
  }

  function carryTo(task: HourTask, finger: FingerPoint) {
    if (grab.current == null) {
      return
    }

    const { zone, from } = readLanding(task, finger)

    grab.current.finger = finger
    grab.current.highestY = Math.min(grab.current.highestY, finger.y)
    grab.current.lowestY = Math.max(grab.current.lowestY, finger.y)
    grab.current.zone = zone
    follow(readInFrame(finger))

    if (task.from != null) {
      foldOverList(zone)
    }

    setHand(function moveGap(current) {
      if (current?.id != task.id || current.from == from) {
        return current
      }

      vibrate('tick')

      return { ...current, from }
    })
  }

  function readLanding(task: HourTask, finger: FingerPoint) {
    const zone = pickDropZone({
      finger,
      list: readBox(listRef.current),
      day: readBox(dayRef.current),
    })

    if (zone == 'list') {
      return { zone, from: null }
    }

    if (zone == 'nowhere' || grab.current == null) {
      return { zone, from: task.from ?? null }
    }

    const slipTop = finger.y - grab.current.held.y
    const minute = readMinute(slipTop - readBox(agendaRef.current).top)
    const { minutes } = task

    if (task.from == null) {
      return { zone, from: pickBeginning({ minute, minutes, step, day }) }
    }

    const planned = { from: task.from, minutes }
    const movedMinutes = minute - grab.current.startMinute

    return { zone, from: moveBeginning(planned, movedMinutes, { step, day }) }
  }

  function readMinute(top: number) {
    return day.from + (top - agendaFirstLineTop) / minuteHeight
  }

  // An event of three hours would hide the whole list, so it becomes a slip.
  function foldOverList(zone: DropZone) {
    const current = grab.current

    if (current == null || current.isFolded == (zone == 'list')) {
      return
    }

    const { box, held } = current

    current.isFolded = zone == 'list'

    if (current.isFolded == false) {
      resize(box, held)
      return
    }

    const foldedHeld = {
      x: (held.x / box.width) * slipSize.width,
      y: (held.y / box.height) * slipSize.height,
    }

    resize(slipSize, foldedHeld)
  }

  function readInFrame<Place extends ScreenBox | FingerPoint>(place: Place) {
    const { left, top } = readBox(frameRef.current)

    if ('left' in place) {
      return { ...place, left: place.left - left, top: place.top - top }
    }

    return { ...place, x: place.x - left, y: place.y - top }
  }

  // The lanes of the agenda, beside the written hours.
  function readLanes(): ScreenBox {
    const agenda = readBox(agendaRef.current)
    const gutterWidth = readGutterWidth(listHours(day).map(formatTime))
    let { left } = agenda

    if (isRightToLeft == false) {
      left += gutterWidth
    }

    return {
      left,
      top: agenda.top + agendaFirstLineTop + 1,
      width: agenda.width - gutterWidth,
      height: agenda.height,
    }
  }

  function readTargetBox(id: string) {
    if (hand?.from == null) {
      return readBox(gapRef.current)
    }

    return readLandingBox({
      events: dayEvents,
      id,
      day,
      minuteHeight,
      lanes: readLanes(),
      isRightToLeft,
    })
  }

  const flyHome = useEffectEvent(function flyHome(id: string) {
    const target = readInFrame(readTargetBox(id) ?? NO_BOX)

    return flyTo(target, function endFlight() {
      setHand(null)
    })
  })

  const landingId = pickLandingId(hand)

  useLayoutEffect(
    function flyToPlace() {
      if (landingId == null) {
        return
      }

      const flight = flyHome(landingId)

      return function stopFlight() {
        flight.stop()
      }
    },
    [landingId],
  )

  const carryWhileScrolling = useEffectEvent(function carryWhileScrolling() {
    if (grab.current == null || heldTask == null) {
      return
    }

    const { finger, highestY, lowestY, zone } = grab.current
    const agendaTop = readBox(agendaRef.current).top
    const scrolledBefore = readScroll()

    // Over the tray, a day that scrolls in itself rests.
    if (dayHeight != null && zone != 'day') {
      return
    }

    // Each edge scrolls only for a finger that came towards it. The first call
    // is for the upper edge, the second for the lower one.
    const fingerPlace = { top: finger.y - agendaTop, height: 0 }

    scrollNearEdge({ ...fingerPlace, movedDown: finger.y - lowestY })
    scrollNearEdge({ ...fingerPlace, movedDown: finger.y - highestY })

    const hasScrolled =
      readBox(agendaRef.current).top != agendaTop ||
      readScroll() != scrolledBefore

    if (hasScrolled) {
      carryTo(heldTask, finger)
    }
  })

  useEffect(
    function scrollWhileCarried() {
      if (isCarried == false) {
        return
      }

      let frame = requestAnimationFrame(scrollAgain)

      function scrollAgain() {
        carryWhileScrolling()
        frame = requestAnimationFrame(scrollAgain)
      }

      return function stopScrolling() {
        cancelAnimationFrame(frame)
        grab.current = null
      }
    },
    [isCarried],
  )

  const tellApp = useEffectEvent(function tellApp(lifted: boolean) {
    onLiftedChange?.(lifted)
  })

  // Also tells the end when the control leaves the screen, or the page around
  // it would stay locked.
  useEffect(
    function tellAboutLift() {
      if (isCarried == false) {
        return
      }

      tellApp(true)

      return function tellAboutEnd() {
        tellApp(false)
      }
    },
    [isCarried],
  )

  useBackButton(isCarried || hand?.way == 'chosen', goBack)

  // Without dragging: a press takes the task, the next one picks its hour.
  function pressTask(id: string) {
    const task = findTask(id)

    if (task == null || isChangeable == false) {
      return
    }

    if (hand?.id == id && hand.way == 'chosen') {
      setHand(null)
      return
    }

    const from = task.from ?? findFreeHour(task)

    setFocusedId(undefined)
    setHand({ id, way: 'chosen', from })
    showHour(from, task)
  }

  function findFreeHour({ minutes }: HourTask) {
    return findFirstFreeTime({
      tasks: givenTasks,
      minutes,
      step,
      day,
      earliest: now ?? day.from,
    })
  }

  function pressEvent(event: AgendaEvent) {
    pressTask(event.id)
  }

  function showHour(from: number, { minutes }: HourTask) {
    showRow({
      top: (from - day.from) * minuteHeight,
      height: fitLength(minutes, day) * minuteHeight + agendaFirstLineTop * 2,
    })
  }

  // The step line above the finger, as in the agenda itself.
  function readPressedHour(top: number, { minutes }: HourTask) {
    return pickBeginning({
      minute: readMinute(top) - step / 2,
      minutes,
      step,
      day,
    })
  }

  function moveChoice(top: number) {
    if (hand != null && heldTask != null) {
      setHand({ ...hand, from: readPressedHour(top, heldTask) })
    }
  }

  function placeChoice(top: number) {
    if (heldTask != null) {
      landChoice(heldTask, readPressedHour(top, heldTask))
    }
  }

  function stepChoice(steps: number) {
    if (hand?.from == null || heldTask == null) {
      return
    }

    const from = pickBeginning({
      minute: hand.from + steps * step,
      minutes: heldTask.minutes,
      step,
      day,
    })

    setHand({ ...hand, from })
    showHour(from, heldTask)
  }

  function confirmChoice() {
    if (hand != null && heldTask != null) {
      landChoice(heldTask, hand.from)
    }
  }

  function returnToList() {
    if (heldTask != null) {
      landChoice(heldTask, null)
    }
  }

  function landChoice(task: HourTask, from: number | null) {
    layAt(readInFrame(readStartBox(task)))
    vibrate('tick')
    setFocusedId(task.id)
    land(task, from)
  }

  // A chosen task from the list flies from its slip, one of the day from its
  // old hour.
  function readStartBox(task: HourTask) {
    if (task.from == null) {
      return readBox(gapRef.current)
    }

    const oldPlace = readLandingBox({
      events: listDayEvents(givenTasks, day),
      id: task.id,
      day,
      minuteHeight,
      lanes: readLanes(),
      isRightToLeft,
    })

    return oldPlace ?? NO_BOX
  }

  // Something has the focus now, so a later move by the app never takes it away.
  function forgetNextFocus() {
    setFocusedId(undefined)
  }

  function rememberFrameWidth(event: LayoutChangeEvent) {
    setFrameWidth(event.nativeEvent.layout.width)
  }

  function writeFlyingWords(task: HourTask) {
    if (hand?.from == null) {
      return words.writeLength(task.minutes)
    }

    return writeTimes(hand.from, task.minutes)
  }

  const dayChanges = {
    onEventCarry: handleCarry,
    onEventChange: stretchTask,
    onEventPress: pressEvent,
  }

  const agenda = (
    <View ref={agendaRef}>
      <DayAgenda
        disabled={disabled}
        events={dayEvents}
        focusedId={focusedId}
        formatTime={formatTime}
        fromHour={fromHour}
        gapId={hand?.id}
        now={now}
        size={size}
        step={step}
        toHour={toHour}
        {...(isChangeable && dayChanges)}
      />

      {hand?.way == 'chosen' && hand.from != null && heldTask != null && (
        <HourChoice
          day={day}
          from={hand.from}
          key={hand.id}
          label={words.chooseHour(heldTask.title)}
          onCancel={cancelChoice}
          onConfirm={confirmChoice}
          onMove={moveChoice}
          onPlace={placeChoice}
          onReturn={returnToList}
          onStep={stepChoice}
          timeWords={writeTimes(hand.from, heldTask.minutes)}
        />
      )}
    </View>
  )

  return (
    <View
      onFocus={forgetNextFocus}
      onLayout={rememberFrameWidth}
      ref={frameRef}
      style={[
        styles.frame,
        isBeside && styles.frameBeside,
        frameWidth == 0 && styles.unmeasured,
        style,
      ]}
    >
      <TaskList
        chosenTask={pickChosenTask(hand, heldTask)}
        describeTouches={describeTouches}
        focusedId={focusedId}
        gapId={pickListGap(hand, heldTask)}
        gapRef={gapRef}
        isBeside={isBeside}
        isChangeable={isChangeable}
        isDisabled={disabled}
        listRef={listRef}
        onCancel={letGo}
        onGapPress={returnToList}
        onPress={pressTask}
        onWebClick={handleWebClick}
        openCount={openTasks.length}
        tasks={listedTasks}
        trayRef={trayRef}
        trayTouches={trayTouches}
        words={words}
      />

      <View ref={dayRef} style={styles.day}>
        {dayHeight == null && agenda}

        {dayHeight != null && (
          <ScrollView
            nestedScrollEnabled
            onLayout={rememberWindowHeight}
            onScroll={rememberScroll}
            ref={scrollRef}
            scrollEnabled={isCarried == false}
            scrollEventThrottle={16}
            style={{ height: dayHeight }}
          >
            {agenda}
          </ScrollView>
        )}
      </View>

      {isFlying && heldTask != null && (
        <View pointerEvents="none" style={[styles.sky, MEASURED_FROM_LEFT]}>
          <Animated.View
            style={[styles.flying, isCarried && styles.lifted, flightStyle]}
          >
            <View style={[styles.face, pickReadingLook(isRightToLeft)]}>
              <SlipFace
                isHour={hand.from != null}
                task={heldTask}
                words={writeFlyingWords(heldTask)}
              />
            </View>
          </Animated.View>
        </View>
      )}

      <Announcement words={news} />
    </View>
  )
}

// The words on the slip still read in the direction of the app.
function pickReadingLook(isRightToLeft: boolean): ViewStyle | null {
  if (isRightToLeft && Platform.OS != 'web') {
    return { direction: 'rtl' }
  }

  return null
}

// A drop is told by the carrying, so the hook has nothing left to change.
function ignoreDrop() {
  return
}

function pickFocusedId(hand: Hand | null, nextFocusedId: string | undefined) {
  if (hand == null) {
    return nextFocusedId
  }

  return undefined
}

function pickLandingId(hand: Hand | null) {
  if (hand?.way == 'landing') {
    return hand.id
  }

  return null
}

function pickChosenTask(hand: Hand | null, task: HourTask | undefined) {
  if (hand?.way == 'chosen') {
    return task
  }

  return undefined
}

// The place in the list that stays open: for a slip in the hand, and for a task
// of the day that may come back.
function pickListGap(hand: Hand | null, task: HourTask | undefined) {
  if (hand == null || (hand.way == 'chosen' && task?.from == null)) {
    return undefined
  }

  return hand.id
}

function readBox(view: ComponentRef<typeof View> | null): ScreenBox {
  if (view == null) {
    return NO_BOX
  }

  const { left, top, width, height } = view.getBoundingClientRect()

  return { left, top, width, height }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: 16,
    },
    frameBeside: {
      flexDirection: 'row',
      gap: 20,
    },
    unmeasured: {
      opacity: 0,
    },
    day: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
    },
    sky: {
      ...StyleSheet.absoluteFill,
      zIndex: 10,
    },
    face: {
      flex: 1,
    },
    flying: {
      position: 'absolute',
      borderRadius: Math.min(design.radiusMedium, 8),
    },
    lifted: {
      boxShadow: design.panelShadow,
    },
  })

  return styles
}

prepareStyles(createStyles)
