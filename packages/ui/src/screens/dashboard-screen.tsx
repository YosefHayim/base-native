import { type ReactNode, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Skeleton } from '../feedback/skeleton'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { CrossFade } from '../motion/cross-fade'
import { MovingNumber } from '../motion/moving-number'
import { Text } from '../words-and-labels/text'
import {
  ChangeLine,
  ChartLine,
  NumberLines,
  PartHeading,
  PeriodChart,
  usePeriod,
} from './dashboard-screen-lines'
import {
  answerPress,
  type DashboardChange,
  type DashboardChart,
  type DashboardDay,
  type DashboardPart,
  type DashboardTask,
  type DoneTasks,
  forgetPress,
  hearTheApp,
  listAllTasks,
  listDoneTasks,
  listFilledParts,
  type PressedTasks,
  pickFigureSize,
  readDay,
  writeSpokenNumber,
} from './dashboard-screen-parts'
import {
  type FinishTask,
  NextTask,
  TaskLines,
  type TaskWords,
} from './dashboard-screen-tasks'
import { ScreenButton } from './screen-button'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenMoment } from './screen-moment'
import { ScreenRowArrow } from './screen-row'

export type {
  DashboardChange,
  DashboardNumber,
  DashboardPart,
  DashboardPeriod,
  DashboardTask,
} from './dashboard-screen-parts'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    dashboardScreen: DashboardWords
  }
}

export interface DashboardWords
  extends TaskWords,
    Pick<SharedWords, 'tryAgain'> {
  toDo: (count: number) => string
  nothingToDo: string
  // After the last task.
  nothingElse: string
  // Over the choice between week, month and year.
  periods: string
  updated: (time: string) => string
  offline: string
  refreshFailed: string
  partFailed: (title: string | undefined) => string
  taskFailed: string
  emptyTitle: string
  emptyLine: string
  start: string
}

const englishWords = {
  toDo(count: number) {
    if (count == 1) {
      return '1 thing needs you today'
    }

    return `${count} things need you today`
  },
  nothingToDo: 'Nothing needs you today',
  nothingElse: 'Nothing else needs you today',
  allDone: "That's everything for today",
  doneTasks(count: number) {
    return `${count} done`
  },
  // The button that ticks a task off.
  finishTask: 'Done',
  // The button that opens a task.
  open: 'Open',
  late: 'Late',
  updated(time: string) {
    return `Updated at ${time}`
  },
  offline: "You're offline",
  refreshFailed: "This didn't refresh",
  partFailed(title: string | undefined) {
    if (title == null) {
      return "This part didn't load"
    }

    return `${title} didn't load`
  },
  taskFailed: "That wasn't saved. Try it once more.",
  emptyTitle: 'Nothing here yet',
  emptyLine: 'Your numbers and tasks appear as soon as there are any.',
  start: 'Start',
  // Only heard, with a screen reader.
  periods: 'Time span',
}

interface DashboardScreenProps {
  // Such as Good morning, Noa. Your app knows the time and the name.
  greeting: string
  // Under the greeting. Without it, the screen says how much is left to do.
  line?: string | undefined
  // The first part leads and is large. The others are quiet lines below it.
  parts: readonly DashboardPart[]
  // Stands beside the greeting, such as an avatar that opens the profile.
  action?: ReactNode
  // Already written for the reader, such as 8:40.
  updatedAt?: string | undefined
  offline?: boolean
  words?: Partial<DashboardWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
  onTaskDone?:
    | ((
        taskId: string,
        isDone: boolean,
      ) => ScreenAnswer | Promise<ScreenAnswer>)
    | undefined
  // Pulling the page down.
  onRefresh?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  // The button on a screen without parts.
  onStart?: (() => void) | undefined
}
const WIDTH_FOR_TWO_COLUMNS = 760

export function DashboardScreen({
  greeting,
  line,
  parts,
  action,
  updatedAt,
  offline = false,
  words: passedWords,
  insets = NO_INSETS,
  style,
  onTaskDone,
  onRefresh,
  onStart,
}: DashboardScreenProps) {
  const words = useWords('dashboardScreen', englishWords, passedWords)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { doneTasks, taskProblem, finishTask } = useDoneTasks(
    listAllTasks(parts),
    onTaskDone,
    words.taskFailed,
  )
  const refreshing = useScreenSend(words.refreshFailed)
  const [isWide, setIsWide] = useState(false)

  const [leadingPart, ...quietParts] = listFilledParts(parts)
  let staleReason: string | null = null

  if (refreshing.problem != null) {
    staleReason = refreshing.problem.message
  }

  if (offline) {
    staleReason = words.offline
  }

  let onFinish: FinishTask | undefined

  if (onTaskDone != null) {
    onFinish = finishTask
  }

  function refresh() {
    if (onRefresh != null) {
      refreshing.send(onRefresh)
    }
  }

  let retry: (() => void) | undefined = refresh

  if (offline) {
    retry = undefined
  }

  function measureScreen({ nativeEvent }: LayoutChangeEvent) {
    setIsWide(nativeEvent.layout.width >= WIDTH_FOR_TWO_COLUMNS)
  }

  let refreshControl: React.JSX.Element | undefined

  if (onRefresh != null) {
    refreshControl = (
      <RefreshControl
        refreshing={refreshing.isSending}
        tintColor={design.mutedForeground}
        onRefresh={refresh}
      />
    )
  }

  const day = readDay(parts, doneTasks)
  const isEmpty = leadingPart == null && parts.length == 0
  let shownLine = line ?? writeDay(day, words)
  let roomAtTheEnd = 40

  // Its button stands as low as the button of every other screen.
  if (isEmpty) {
    roomAtTheEnd = 16
  }

  // The leading part says it large already.
  if (line == null && leadingPart?.kind == 'tasks' && day?.openCount == 0) {
    shownLine = null
  }

  return (
    <View
      style={[styles.screen, { paddingTop: insets.top }, style]}
      onLayout={measureScreen}
    >
      <ScrollView
        contentContainerStyle={[
          styles.content,
          isWide && styles.contentWide,
          { paddingBottom: insets.bottom + roomAtTheEnd },
        ]}
        refreshControl={refreshControl}
        style={styles.scroll}
      >
        <View style={styles.top}>
          <View style={styles.topWords}>
            <Text accessibilityRole="header" style={styles.greeting}>
              {greeting}
            </Text>
            {shownLine != null && (
              <CrossFade name={shownLine}>
                <Text accessibilityLiveRegion="polite" style={styles.line}>
                  {shownLine}
                </Text>
              </CrossFade>
            )}
          </View>
          {action}
        </View>

        {staleReason != null && (
          <StaleLine
            reason={staleReason}
            updatedAt={updatedAt}
            words={words}
            // Without a connection there is nothing to try.
            onRetry={retry}
          />
        )}

        {taskProblem != null && (
          <Text accessibilityLiveRegion="polite" style={styles.taskProblem}>
            {taskProblem}
          </Text>
        )}

        {isEmpty && (
          <ScreenMoment
            footer={
              onStart != null && (
                <ScreenButton label={words.start} onPress={onStart} />
              )
            }
            line={words.emptyLine}
            title={words.emptyTitle}
          />
        )}

        {leadingPart != null && (
          <View style={[styles.parts, isWide && styles.partsWide]}>
            <View style={isWide && styles.column}>
              <LeadingPart
                doneTasks={doneTasks}
                key={leadingPart.id}
                part={leadingPart}
                words={words}
                onFinish={onFinish}
              />
            </View>

            <View style={isWide && styles.column}>
              {quietParts.map(function showQuietPart(part, place) {
                const partBefore = quietParts[place - 1] ?? leadingPart
                const goesOn = isOnlyLines(part) && isOnlyLines(partBefore)
                const startsColumn = isWide && place == 0
                const standsApart = goesOn == false && startsColumn == false

                return (
                  <View key={part.id} style={standsApart && styles.apart}>
                    <QuietPart
                      doneTasks={doneTasks}
                      part={part}
                      words={words}
                      onFinish={onFinish}
                    />
                  </View>
                )
              })}
            </View>
          </View>
        )}

        {updatedAt != null && staleReason == null && (
          <Text style={styles.updated}>{words.updated(updatedAt)}</Text>
        )}
      </ScrollView>
    </View>
  )
}

// Ticks at once, and takes the tick back when the app couldn't save it.
function useDoneTasks(
  tasks: readonly DashboardTask[] | null,
  onTaskDone: DashboardScreenProps['onTaskDone'],
  failedMessage: string,
) {
  const [pressedTasks, setPressedTasks] = useState<PressedTasks>({})
  const [taskProblem, setTaskProblem] = useState<string | null>(null)
  const savingIds = useRef(new Set<string>())
  let heardTasks = pressedTasks

  // While the tasks load, the app says nothing about them.
  if (tasks != null) {
    heardTasks = hearTheApp(pressedTasks, tasks)
  }

  if (heardTasks != pressedTasks) {
    setPressedTasks(heardTasks)
  }

  function pressTask(taskId: string, isDone: boolean) {
    const task = tasks?.find(function isPressed({ id }) {
      return id == taskId
    })

    const wasDone = task?.done == true

    setPressedTasks(function press(shownTasks) {
      return {
        ...shownTasks,
        [taskId]: { isDone, wasDone, isSaving: true, hasNews: false },
      }
    })
  }

  function takePressBack(taskId: string) {
    setPressedTasks(function takeBack(shownTasks) {
      return forgetPress(shownTasks, taskId)
    })
  }

  async function finishTask(taskId: string, isDone: boolean) {
    // Two answers about one task could arrive in the wrong order.
    if (onTaskDone == null || savingIds.current.has(taskId)) {
      return
    }

    savingIds.current.add(taskId)
    pressTask(taskId, isDone)
    setTaskProblem(null)

    try {
      const problem = await onTaskDone(taskId, isDone)

      if (problem != null) {
        takePressBack(taskId)
        setTaskProblem(problem.message)

        return
      }

      setPressedTasks(function endSaving(shownTasks) {
        return answerPress(shownTasks, taskId)
      })
    } catch {
      takePressBack(taskId)
      setTaskProblem(failedMessage)
    } finally {
      savingIds.current.delete(taskId)
    }
  }

  return { doneTasks: listDoneTasks(heardTasks), taskProblem, finishTask }
}

function writeDay(
  day: DashboardDay | null,
  words: DashboardWords,
): string | null {
  if (day == null) {
    return null
  }

  if (day.openCount > 0) {
    return words.toDo(day.openCount)
  }

  if (day.taskCount > 0) {
    return words.nothingElse
  }

  return words.nothingToDo
}

// Numbers and charts without a heading go on under each other as one list.
function isOnlyLines(part: DashboardPart): boolean {
  if (part.state == 'failed' || part.kind == 'chart') {
    return true
  }

  return part.kind == 'numbers' && part.title == null
}

interface PartProps {
  part: DashboardPart
  doneTasks: DoneTasks
  words: DashboardWords
  onFinish: FinishTask | undefined
}

function LeadingPart({ part, doneTasks, words, onFinish }: PartProps) {
  const styles = useStyles(createStyles)

  if (part.state == 'loading') {
    return (
      <View aria-hidden={true} style={styles.waiting}>
        <Skeleton entrance="fade" style={styles.waitingLabel} />
        <Skeleton entrance="fade" style={styles.waitingFigure} />
        <Skeleton entrance="fade" style={styles.waitingLine} />
      </View>
    )
  }

  if (part.state == 'failed') {
    return <FailedLine part={part} words={words} />
  }

  switch (part.kind) {
    case 'numbers': {
      const [firstNumber, ...otherNumbers] = part.numbers

      if (firstNumber == null) {
        return null
      }

      return (
        <View>
          <LeadingFigure
            amount={firstNumber.amount}
            change={firstNumber.change}
            label={firstNumber.label}
            onPress={firstNumber.onPress}
          />
          <NumberLines numbers={otherNumbers} />
        </View>
      )
    }

    case 'chart':
      return <LeadingChart part={part} periodsLabel={words.periods} />

    case 'tasks':
      return (
        <NextTask
          doneTasks={doneTasks}
          tasks={part.tasks}
          words={words}
          onFinish={onFinish}
        />
      )

    case 'own':
      return <View style={styles.own}>{part.children}</View>
  }
}

function QuietPart({ part, doneTasks, words, onFinish }: PartProps) {
  const styles = useStyles(createStyles)

  if (part.state == 'loading') {
    return (
      <View aria-hidden={true} style={styles.waiting}>
        <Skeleton entrance="fade" style={styles.waitingLine} />
        <Skeleton entrance="fade" style={styles.waitingRow} />
        <Skeleton entrance="fade" style={styles.waitingRow} />
      </View>
    )
  }

  if (part.state == 'failed') {
    return <FailedLine part={part} words={words} />
  }

  if (part.kind == 'chart') {
    return <ChartLine part={part} periodsLabel={words.periods} />
  }

  const inside = (
    <>
      {part.kind == 'numbers' && <NumberLines numbers={part.numbers} />}
      {part.kind == 'tasks' && (
        <TaskLines
          doneTasks={doneTasks}
          tasks={part.tasks}
          words={words}
          onFinish={onFinish}
        />
      )}
      {part.kind == 'own' && part.children}
    </>
  )

  if (part.title == null) {
    return inside
  }

  return (
    <View>
      <PartHeading>{part.title}</PartHeading>
      <View style={styles.headed}>
        <View style={styles.withoutFirstLine}>{inside}</View>
      </View>
    </View>
  )
}

interface LeadingFigureProps {
  label: string
  amount: string
  change?: DashboardChange | undefined
  onPress?: (() => void) | undefined
}

function LeadingFigure({ label, amount, change, onPress }: LeadingFigureProps) {
  const styles = useStyles(createStyles)
  const fontSize = pickFigureSize(amount)

  const inside = (
    <>
      <View style={styles.leadingTop}>
        <Text accessibilityRole="header" style={styles.leadingLabel}>
          {label}
        </Text>
        {onPress != null && <ScreenRowArrow />}
      </View>
      <MovingNumber
        numberOfLines={1}
        style={[styles.figure, { fontSize, lineHeight: fontSize * 1.15 }]}
      >
        {amount}
      </MovingNumber>
      {change != null && <ChangeLine change={change} isLarge={true} />}
    </>
  )

  if (onPress == null) {
    return <View style={styles.leading}>{inside}</View>
  }

  return (
    <Pressable
      accessibilityLabel={writeSpokenNumber({ label, amount, change })}
      accessibilityRole="button"
      style={styles.leading}
      onPress={onPress}
    >
      {inside}
    </Pressable>
  )
}

interface LeadingChartProps {
  part: DashboardChart
  periodsLabel: string
}

function LeadingChart({ part, periodsLabel }: LeadingChartProps) {
  const styles = useStyles(createStyles)
  const { period, choosePeriod } = usePeriod(part.periods)

  if (period == null) {
    return null
  }

  return (
    <View style={styles.leadingChart}>
      <LeadingFigure
        amount={period.amount}
        change={period.change}
        label={period.title ?? part.title}
      />
      <PeriodChart
        part={part}
        period={period}
        periodsLabel={periodsLabel}
        onChoose={choosePeriod}
      />
    </View>
  )
}

interface FailedLineProps {
  part: DashboardPart
  words: DashboardWords
}

function FailedLine({ part, words }: FailedLineProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityLiveRegion="polite" style={styles.failed}>
      <Text style={styles.failedWords}>{words.partFailed(part.title)}</Text>
      {part.onRetry != null && (
        <RetryButton label={words.tryAgain} onPress={part.onRetry} />
      )}
    </View>
  )
}

interface StaleLineProps {
  reason: string
  updatedAt: string | undefined
  words: DashboardWords
  onRetry: (() => void) | undefined
}

// Old numbers are better than none, as long as they say how old they are.
function StaleLine({ reason, updatedAt, words, onRetry }: StaleLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  let sentence = reason

  if (updatedAt != null) {
    sentence = `${reason} · ${words.updated(updatedAt)}`
  }

  return (
    <View accessibilityLiveRegion="polite" style={styles.stale}>
      <Icon
        color={design.mutedForeground}
        height={18}
        name="cloud"
        width={18}
      />
      <Text style={styles.staleWords}>{sentence}</Text>
      {onRetry != null && (
        <RetryButton label={words.tryAgain} onPress={onRetry} />
      )}
    </View>
  )
}

interface RetryButtonProps {
  label: string
  onPress: () => void
}

function RetryButton({ label, onPress }: RetryButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={styles.retry}
      onPress={onPress}
    >
      <Text style={styles.retryWords}>{label}</Text>
    </Pressable>
  )
}

const TOUCH_SIDE = 44
const SIDE_GAP = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.background,
    },
    scroll: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      paddingTop: 16,
      paddingHorizontal: SIDE_GAP,
    },
    contentWide: {
      maxWidth: 960,
      paddingTop: 40,
    },
    top: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    topWords: {
      flex: 1,
      gap: 1,
    },
    greeting: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 23,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    parts: {
      paddingTop: 36,
    },
    partsWide: {
      flexDirection: 'row',
      gap: 72,
    },
    column: {
      flex: 1,
    },
    apart: {
      marginTop: 36,
    },
    // The heading already divides, so the first line is cut off.
    // It also leaves room for the ring of the keys beside the words.
    headed: {
      overflow: 'hidden',
      marginHorizontal: -8,
      paddingHorizontal: 8,
    },
    withoutFirstLine: {
      marginTop: -1,
    },
    leading: {
      paddingBottom: 28,
    },
    leadingTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    leadingLabel: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
    },
    figure: {
      color: design.foreground,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
      letterSpacing: -2,
    },
    leadingChart: {
      paddingBottom: 24,
    },
    own: {
      paddingBottom: 28,
    },
    failed: {
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    failedWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
    },
    stale: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 8,
    },
    staleWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    taskProblem: {
      marginTop: 12,
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 20,
    },
    retry: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    retryWords: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
    },
    updated: {
      marginTop: 28,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    waiting: {
      gap: 14,
      paddingBottom: 28,
    },
    waitingLabel: {
      width: 120,
      height: 16,
    },
    waitingFigure: {
      width: 210,
      height: 56,
      borderRadius: design.radiusLarge,
    },
    waitingLine: {
      width: 168,
      height: 14,
    },
    waitingRow: {
      height: 40,
    },
  })

  return styles
}

prepareStyles(createStyles)
