import {
  type ComponentRef,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  ScrollView,
  type StyleProp,
  StyleSheet,
  useAnimatedValue,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useLanguage,
  useLooks,
  useVibration,
} from '../design/design-provider'
import type { SomeWords, WeekStart } from '../design/language'
import { useLocale } from '../design/locale'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Tabs, TabsList, TabsTrigger } from '../navigation/tabs'
import { readWeekdayNumber } from './calendar-days'
import { countDaysBetween } from './event-calendar-times'
import { pickWeekStart } from './event-calendar-week'
import { type Carry, type CarryScroller, useCarry } from './event-carry'
import { MovedNotice, type MovedNoticeAction } from './moved-notice'
import {
  BAR_HEIGHT,
  type BarPlace,
  TimelineBar,
  type TimelineTools,
} from './project-timeline-bar'
import {
  mirror,
  type TaskLine,
  TimelineBack,
  TimelineHead,
  TimelineLines,
} from './project-timeline-grid'
import {
  GROUP_HEIGHT,
  NARROW_NAME_HEIGHT,
  TimelineNames,
} from './project-timeline-names'
import {
  createScale,
  readDayStart,
  type TimelineScale,
  type TimelineZoom,
} from './project-timeline-scale'
import {
  countDaysTooEarly,
  countTaskDays,
  isStillAsLeft,
  listBlockers,
  listConflicts,
  listRows,
  mapTasksById,
  moveFollowers,
  moveTask,
  readRange,
  type TaskChange,
  type TaskMove,
  type TimelineRow,
  type TimelineTask,
  takeBackDays,
} from './project-timeline-tasks'
import {
  createTimelineWriter,
  englishProjectTimelineWords,
  type ProjectTimelineWords,
  writeSpanWithDays,
} from './project-timeline-words'

export type { TimelineZoom } from './project-timeline-scale'
export type { TimelineTask } from './project-timeline-tasks'
export type { ProjectTimelineWords } from './project-timeline-words'

interface ProjectTimelineProps {
  tasks?: readonly TimelineTask[]
  defaultTasks?: readonly TimelineTask[]
  onTasksChange?: (tasks: readonly TimelineTask[]) => void
  onTaskPress?: (task: TimelineTask) => void
  onLiftedChange?: (lifted: boolean) => void
  zoom?: TimelineZoom
  defaultZoom?: TimelineZoom
  onZoomChange?: (zoom: TimelineZoom) => void
  now?: Date
  weekStartsOn?: WeekStart
  words?: SomeWords<ProjectTimelineWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LastChange extends TaskChange {
  taskId: string
}

const NO_TASKS: readonly TimelineTask[] = []
const LEAST_WIDE_WIDTH = 560
const WIDE_ROW_HEIGHT = 48
const NARROW_ROW_HEIGHT = 62
const MILESTONE_WIDTH = 16
// How far from the start a day stands that was scrolled to.
const SHARE_BEFORE_DAY = 0.3

// Phones count a mirrored scroll differently, so the inside always runs from
// left to right and every place is mirrored by hand. A phone reads this from
// the style, a browser from dir.
const PHONE_DIRECTION: ViewStyle = Platform.select({
  web: {},
  default: { direction: 'ltr' },
})

export function ProjectTimeline({
  tasks,
  defaultTasks = NO_TASKS,
  onTasksChange,
  onTaskPress,
  onLiftedChange,
  zoom,
  defaultZoom = 'weeks',
  onZoomChange,
  now,
  weekStartsOn,
  words: ownWords,
  disabled = false,
  style,
  entrance,
}: ProjectTimelineProps) {
  const looks = useLooks(describeLooks)
  const language = useLanguage()
  const locale = useLocale()
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const isMotionReduced = useReducedMotion()
  const hintId = useId()

  const [ownTasks, setOwnTasks] = useState(defaultTasks)
  const [ownZoom, setOwnZoom] = useState(defaultZoom)
  const [width, setWidth] = useState(0)
  const [windowWidth, setWindowWidth] = useState(0)
  const [lastChange, setLastChange] = useState<LastChange | null>(null)
  const allTasks = tasks ?? ownTasks
  // The time shown stays while tasks move, or the ground would slip away.
  const [firstRange] = useState(function readFirstRange() {
    return readRange(allTasks)
  })

  const windowRef = useRef<ComponentRef<typeof View>>(null)
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const offsetRef = useRef(0)
  const middleDayRef = useRef<number | null>(null)
  const scrolled = useAnimatedValue(0)

  const shownZoom = zoom ?? ownZoom
  const allLabels = useWords(
    'projectTimeline',
    englishProjectTimelineWords,
    ownWords,
  )
  const writer = createTimelineWriter(locale)
  const isNarrow = width < LEAST_WIDE_WIDTH
  const weekStart = pickWeekStart(language, weekStartsOn)
  const liveRange = readRange(allTasks)
  const scale = createScale({
    from: pickEarlier(firstRange.from, liveRange.from),
    to: pickLater(firstRange.to, liveRange.to),
    zoom: shownZoom,
    weekStartsOn: readWeekdayNumber(weekStart),
    leastWidth: windowWidth,
  })
  const isChangeable =
    disabled == false && (tasks == null || onTasksChange != null)

  const scroller: CarryScroller = {
    axis: 'x',
    windowRef,
    offsetRef,
    scrollTo: function scrollAtOnce(offset) {
      return scrollInside(offset, false)
    },
  }

  function scrollInside(offset: number, isAnimated: boolean) {
    const furthestOffset = Math.max(0, scale.width - windowWidth)
    const reached = Math.max(0, Math.min(furthestOffset, offset))

    offsetRef.current = reached
    scrollRef.current?.scrollTo({ x: reached, animated: isAnimated })

    return reached
  }

  const {
    carry,
    areaRef,
    areaTouches,
    describeTouches,
    handleWebClick,
    letGo,
  } = useCarry({
    canCarry: isChangeable,
    scroller,
    stepWidth: scale.dayWidth,
    onDrop: dropBar,
    onPress: pressTask,
    onLiftedChange,
  })

  const daysBefore = countDaysBetween(scale.firstDay, firstRange.from)

  const scrollToMiddleDay = useEffectEvent(function scrollToMiddleDay() {
    const firstShown = now ?? firstRange.from
    const daysToMiddle =
      (windowWidth * (0.5 - SHARE_BEFORE_DAY)) / scale.dayWidth
    const firstMiddle =
      countDaysBetween(firstRange.from, firstShown) + daysToMiddle
    const middleDay = middleDayRef.current ?? firstMiddle

    let offset = (daysBefore + middleDay) * scale.dayWidth - windowWidth / 2

    if (isRightToLeft) {
      offset = scale.width - windowWidth - offset
    }

    middleDayRef.current = middleDay
    scrollInside(offset, false)
  })

  // Every zoom keeps the day in the middle where it is. The first one begins
  // shortly before today, or before the first task. A moved task must not move
  // the days.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only the width of the window is read here, a change of another one places the day again
  useLayoutEffect(
    function keepMiddleDay() {
      if (windowWidth > 0) {
        scrollToMiddleDay()
      }
    },
    [shownZoom, windowWidth, isRightToLeft, daysBefore, scale.width],
  )

  function followScroll({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) {
    const offset = nativeEvent.contentOffset.x
    let offsetFromFirstDay = offset

    if (isRightToLeft) {
      offsetFromFirstDay = scale.width - windowWidth - offset
    }

    scrolled.setValue(offset)
    offsetRef.current = offset
    middleDayRef.current =
      (offsetFromFirstDay + windowWidth / 2) / scale.dayWidth - daysBefore
  }

  function readMove({ grip, moveX }: Carry): TaskMove {
    const dayCount = Math.round(moveX / scale.dayWidth)

    if (isRightToLeft) {
      return { grip, dayCount: -dayCount }
    }

    return { grip, dayCount }
  }

  function changeOne(id: string, move: TaskMove) {
    return allTasks.map(function pickTask(task) {
      if (task.id == id) {
        return moveTask(task, move)
      }

      return task
    })
  }

  function saveTasks(nextTasks: readonly TimelineTask[]) {
    setOwnTasks(nextTasks)
    onTasksChange?.(nextTasks)
  }

  function changeTask(id: string, move: TaskMove) {
    const after = changeOne(id, move)
    const isChanged = after.some(function isMoved(task, position) {
      return task != allTasks[position]
    })

    if (isChangeable == false || isChanged == false) {
      return
    }

    vibrate('tick')
    saveTasks(after)

    // Several steps with the keys are one change, so one press takes all back.
    let before = allTasks

    if (lastChange?.taskId == id && isStillAsLeft(allTasks, lastChange)) {
      before = lastChange.before
    }

    setLastChange({ taskId: id, before, after })
  }

  function dropBar(lastCarry: Carry) {
    changeTask(lastCarry.id, readMove(lastCarry))
  }

  function takeBack() {
    if (lastChange != null) {
      saveTasks(takeBackDays(allTasks, lastChange))
      setLastChange(null)
    }
  }

  function moveTheOthers() {
    if (lastChange != null) {
      const after = moveFollowers(allTasks, lastChange.taskId)

      saveTasks(after)
      setLastChange({ ...lastChange, after })
    }
  }

  function pressTask(id: string) {
    const task = findTask(allTasks, id)

    if (task != null && disabled == false) {
      onTaskPress?.(task)
    }
  }

  function chooseZoom(name: string) {
    if (name == 'days' || name == 'weeks' || name == 'months') {
      setOwnZoom(name)
      onZoomChange?.(name)
    }
  }

  function showDay(day: Date) {
    const start = readDayStart(scale, day)
    let offset = start - windowWidth * SHARE_BEFORE_DAY

    if (isRightToLeft) {
      offset = scale.width - windowWidth - offset
    }

    scrollInside(offset, isMotionReduced == false)
  }

  function showToday() {
    if (now != null) {
      showDay(now)
    }
  }

  function stepTask(id: string, move: TaskMove) {
    const task = findTask(allTasks, id)

    changeTask(id, move)

    if (task == null) {
      return
    }

    const place = readPlace(moveTask(task, move), 0)
    const isInSight =
      place.left > offsetRef.current &&
      place.left + place.width < offsetRef.current + windowWidth

    if (isInSight == false) {
      scrollInside(place.left - windowWidth * SHARE_BEFORE_DAY, false)
    }
  }

  // While one is held, the tasks behind it show where they would have to go.
  let liveTasks = allTasks
  let pushedTasks = NO_TASKS

  if (carry != null) {
    const heldTasks = changeOne(carry.id, readMove(carry))

    liveTasks = heldTasks
    pushedTasks = listPushedTasks(heldTasks, carry.id)
  }

  let taskHeight = WIDE_ROW_HEIGHT

  if (isNarrow) {
    taskHeight = NARROW_ROW_HEIGHT
  }

  const rows = listRows(liveTasks)
  const rowTops = listRowTops(rows, taskHeight)
  const rowsHeight = rowTops.at(-1) ?? 0
  const liveTasksById = mapTasksById(liveTasks)
  const rowTopsById = new Map<string, number>()
  const daysTooEarlyById = new Map<string, number>()

  for (const [position, row] of rows.entries()) {
    if (row.kind == 'task') {
      rowTopsById.set(row.task.id, rowTops[position] ?? 0)
    }
  }

  for (const { taskId, daysTooEarly } of listConflicts(liveTasks)) {
    const mostDays = Math.max(readDaysTooEarly(taskId), daysTooEarly)

    daysTooEarlyById.set(taskId, mostDays)
  }

  function readPlace(task: TimelineTask, rowTop: number): BarPlace {
    const daysWidth = countTaskDays(task) * scale.dayWidth
    let barWidth = daysWidth
    let top = rowTop + (taskHeight - BAR_HEIGHT) / 2

    if (isNarrow) {
      top = rowTop + NARROW_NAME_HEIGHT + 4
    }

    // A milestone stands in the middle of its day.
    if (task.milestone) {
      barWidth = MILESTONE_WIDTH
    }

    const start = readDayStart(scale, task.from) + (daysWidth - barWidth) / 2
    const left = mirror(scale, { start, width: barWidth }, isRightToLeft)

    return { left, width: barWidth, top }
  }

  function findRowTop(id: string) {
    return rowTopsById.get(id) ?? 0
  }

  function readDaysTooEarly(id: string) {
    return daysTooEarlyById.get(id) ?? 0
  }

  function listLines() {
    const lines: TaskLine[] = []

    for (const task of liveTasks) {
      for (const blocker of listBlockers(task, liveTasksById)) {
        lines.push({
          key: `${blocker.id} ${task.id}`,
          from: readPlace(blocker, findRowTop(blocker.id)),
          to: readPlace(task, findRowTop(task.id)),
          isTooEarly: countDaysTooEarly(task, blocker) > 0,
        })
      }
    }

    return lines
  }

  function writeSpokenWords(task: TimelineTask) {
    const parts = [task.title]
    const daysTooEarly = readDaysTooEarly(task.id)
    const blockerTitles = listBlockers(task, liveTasksById).map(
      function readTitle({ title }) {
        return title
      },
    )

    if (task.milestone) {
      parts.push(allLabels.milestone)
    }

    parts.push(writeSpanWithDays(task, writer, allLabels))

    if (task.person != null) {
      parts.push(task.person)
    }

    if (task.progress != null) {
      parts.push(allLabels.percentDone(Math.round(task.progress * 100)))
    }

    if (blockerTitles.length > 0) {
      parts.push(allLabels.waitsFor(blockerTitles.join(', ')))
    }

    if (daysTooEarly > 0) {
      parts.push(allLabels.tooEarly(daysTooEarly))
    }

    return parts.join(', ')
  }

  // It is only shown while the tasks still lie as the change left them.
  function readShownChange() {
    if (lastChange == null || carry != null) {
      return null
    }

    if (isStillAsLeft(allTasks, lastChange) == false) {
      return null
    }

    const task = findTask(allTasks, lastChange.taskId)

    if (task == null) {
      return null
    }

    const pushedCount = listPushedTasks(allTasks, task.id).length
    const undo: MovedNoticeAction = { label: allLabels.undo, onPress: takeBack }

    if (pushedCount == 0) {
      const words = writeSpanWithDays(task, writer, allLabels)

      return { task, words, actions: [undo] }
    }

    const moveToo: MovedNoticeAction = {
      label: allLabels.moveFollowers,
      onPress: moveTheOthers,
    }

    return {
      task,
      words: allLabels.followersTooEarly(pushedCount),
      actions: [moveToo, undo],
    }
  }

  function rememberWidth({ nativeEvent }: LayoutChangeEvent) {
    setWidth(nativeEvent.layout.width)
  }

  function rememberWindow({ nativeEvent }: LayoutChangeEvent) {
    setWindowWidth(nativeEvent.layout.width)
  }

  const tools: TimelineTools = {
    words: allLabels,
    writer,
    isRightToLeft,
    isChangeable,
    isPressable: disabled == false && onTaskPress != null,
    hintId,
    onStep: stepTask,
    onPress: pressTask,
  }

  const change = readShownChange()
  let news = ''

  if (change != null) {
    news = `${change.task.title}, ${change.words}`
  }

  const heldTask = findTask(liveTasks, carry?.id ?? '')
  let heldWords = ''

  // With more room they stand above the bar.
  if (heldTask != null && isNarrow) {
    heldWords = writeSpanWithDays(heldTask, writer, allLabels)
  }

  const names = (
    <TimelineNames
      heldTaskId={carry?.id}
      heldWords={heldWords}
      isNarrow={isNarrow}
      words={allLabels}
      onPress={showDay}
      readDaysTooEarly={readDaysTooEarly}
      rows={rows}
      rowsHeight={rowsHeight}
      rowTops={rowTops}
      taskHeight={taskHeight}
    />
  )

  return (
    <Entrance preset={entrance} style={[looks.frame, style]}>
      <View onLayout={rememberWidth} style={disabled && looks.disabled}>
        <View style={looks.bar}>
          <Tabs entrance="none" onValueChange={chooseZoom} value={shownZoom}>
            <TabsList>
              <TabsTrigger value="days">{allLabels.days}</TabsTrigger>
              <TabsTrigger value="weeks">{allLabels.weeks}</TabsTrigger>
              <TabsTrigger value="months">{allLabels.months}</TabsTrigger>
            </TabsList>
          </Tabs>

          {now != null && (
            <Button
              entrance="none"
              label={allLabels.today}
              onPress={showToday}
              size="sm"
              variant="outline"
            />
          )}
        </View>

        <View style={looks.body}>
          {isNarrow == false && names}

          <View onLayout={rememberWindow} ref={windowRef} style={looks.window}>
            <ScrollView
              dir="ltr"
              horizontal
              onScroll={followScroll}
              ref={scrollRef}
              scrollEnabled={carry == null}
              scrollEventThrottle={16}
              showsHorizontalScrollIndicator={false}
              style={PHONE_DIRECTION}
            >
              <View style={{ width: scale.width }}>
                <TimelineHead
                  isRightToLeft={isRightToLeft}
                  scale={scale}
                  scrolled={scrolled}
                  windowWidth={windowWidth}
                  writer={writer}
                />

                <View
                  ref={areaRef}
                  style={{ height: rowsHeight }}
                  {...areaTouches}
                >
                  <TimelineBack isRightToLeft={isRightToLeft} scale={scale} />

                  {liveTasks.map(function drawRowLine({ id }) {
                    const top = findRowTop(id) + taskHeight - 1

                    return (
                      <View
                        key={id}
                        pointerEvents="none"
                        style={[looks.rowLine, { top }]}
                      />
                    )
                  })}

                  <TodayLine
                    isRightToLeft={isRightToLeft}
                    now={now}
                    scale={scale}
                  />

                  <TimelineLines
                    height={rowsHeight}
                    isRightToLeft={isRightToLeft}
                    lines={listLines()}
                    scale={scale}
                  />

                  {pushedTasks.map(function drawPushedPlace(task) {
                    return (
                      <View
                        key={task.id}
                        pointerEvents="none"
                        style={[
                          looks.pushed,
                          readPlace(task, findRowTop(task.id)),
                        ]}
                      />
                    )
                  })}

                  {liveTasks.map(function drawBar(task) {
                    return (
                      <TimelineBar
                        describeTouches={describeTouches}
                        hasTag={isNarrow == false}
                        isHeld={carry?.id == task.id}
                        isTooEarly={readDaysTooEarly(task.id) > 0}
                        key={task.id}
                        onCancel={letGo}
                        onWebClick={handleWebClick}
                        place={readPlace(task, findRowTop(task.id))}
                        spokenWords={writeSpokenWords(task)}
                        task={task}
                        tools={tools}
                      />
                    )
                  })}
                </View>
              </View>
            </ScrollView>

            {isNarrow && names}
          </View>
        </View>

        {change != null && (
          <MovedNotice
            actions={change.actions}
            key={change.task.id}
            title={change.task.title}
            words={change.words}
          />
        )}

        {Platform.OS == 'web' && (
          <Text aria-hidden id={hintId} style={looks.unseen}>
            {allLabels.keyboardHint}
          </Text>
        )}
        <Announcement words={news} />
      </View>
    </Entrance>
  )
}

interface TodayLineProps {
  now: Date | undefined
  scale: TimelineScale
  isRightToLeft: boolean
}

function TodayLine({ now, scale, isRightToLeft }: TodayLineProps) {
  const looks = useLooks(describeLooks)

  if (now == null) {
    return null
  }

  const daysPassed = countDaysBetween(scale.firstDay, now)

  if (daysPassed < 0 || daysPassed >= scale.dayCount) {
    return null
  }

  const start = (daysPassed + 0.5) * scale.dayWidth
  const left = mirror(scale, { start, width: 0 }, isRightToLeft)

  return (
    <View aria-hidden pointerEvents="none" style={[looks.today, { left }]}>
      <View style={looks.todayLine} />
      <View style={looks.todayDot} />
    </View>
  )
}

// The tasks that have to move on because the one before them did.
function listPushedTasks(tasks: readonly TimelineTask[], changedId: string) {
  return moveFollowers(tasks, changedId).filter(
    function isPushed(task, position) {
      return task != tasks[position]
    },
  )
}

function findTask(tasks: readonly TimelineTask[], id: string) {
  return tasks.find(function hasId(task) {
    return task.id == id
  })
}

function pickEarlier(one: Date, other: Date): Date {
  if (one < other) {
    return one
  }

  return other
}

function pickLater(one: Date, other: Date): Date {
  if (one > other) {
    return one
  }

  return other
}

// The top of every row, and at the end the height of all of them.
function listRowTops(rows: readonly TimelineRow[], taskHeight: number) {
  const rowTops = [0]
  let top = 0

  for (const row of rows) {
    if (row.kind == 'group') {
      top += GROUP_HEIGHT
    } else {
      top += taskHeight
    }

    rowTops.push(top)
  }

  return rowTops
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    bar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      paddingBottom: 14,
    },
    // The line with the way back has its place below the last row.
    body: {
      flexDirection: 'row',
      paddingBottom: 66,
    },
    window: {
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
    },
    rowLine: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 1,
      backgroundColor: design.border,
    },
    pushed: {
      position: 'absolute',
      height: BAR_HEIGHT,
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: design.mutedForeground,
      borderRadius: Math.min(design.radiusMedium, 7),
    },
    today: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      width: 0,
    },
    todayLine: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: -1,
      width: 2,
      backgroundColor: design.primary,
      opacity: 0.4,
    },
    todayDot: {
      position: 'absolute',
      top: -4,
      left: -4,
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: design.primary,
    },
    unseen: {
      display: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
