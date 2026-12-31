import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  RefreshControl,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Skeleton } from '../feedback/skeleton'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { CrossFade } from '../motion/cross-fade'
import { Text } from '../words-and-labels/text'
import { HeadedPart } from './dashboard-headed-part'
import { DashboardNumbers } from './dashboard-numbers'
import { ChartLine, PeriodChart, usePeriod } from './dashboard-screen-lines'
import { FailedLine, StaleLine } from './dashboard-screen-notices'
import {
  type DashboardChart,
  type DashboardDay,
  type DashboardPart,
  type DoneTasks,
  listAllTasks,
  listFilledParts,
  readDay,
} from './dashboard-screen-parts'
import type { FinishTask } from './dashboard-screen-tasks'
import {
  type DashboardWords,
  useDashboardWords,
} from './dashboard-screen-words'
import { DashboardTasks } from './dashboard-tasks'
import { type SaveTask, useDoneTasks } from './dashboard-tasks-parts'
import { LeadingFigure } from './leading-figure'
import { ScreenButton } from './screen-button'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenMoment } from './screen-moment'

export type {
  DashboardChange,
  DashboardNumber,
  DashboardPart,
  DashboardPeriod,
  DashboardTask,
} from './dashboard-screen-parts'
export type { DashboardWords } from './dashboard-screen-words'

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
  onTaskDone?: SaveTask | undefined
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
  const words = useDashboardWords(passedWords)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const { doneTasks, taskProblem, finishTask } = useDoneTasks({
    tasks: listAllTasks(parts),
    onTaskDone,
    failedMessage: words.taskFailed,
  })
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

// The large part at the start. Each kind of part is one area.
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
          <DashboardNumbers numbers={otherNumbers} />
        </View>
      )
    }

    case 'chart':
      return <LeadingChart part={part} periodsLabel={words.periods} />

    case 'tasks':
      return (
        <DashboardTasks
          doneTasks={doneTasks}
          leading={true}
          tasks={part.tasks}
          words={words}
          onFinish={onFinish}
        />
      )

    case 'own':
      return <View style={styles.own}>{part.children}</View>
  }
}

// A quiet part below the leading one.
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

  switch (part.kind) {
    case 'chart':
      return <ChartLine part={part} periodsLabel={words.periods} />

    case 'numbers':
      return <DashboardNumbers numbers={part.numbers} title={part.title} />

    case 'tasks':
      return (
        <DashboardTasks
          doneTasks={doneTasks}
          tasks={part.tasks}
          title={part.title}
          words={words}
          onFinish={onFinish}
        />
      )

    case 'own':
      return <HeadedPart title={part.title}>{part.children}</HeadedPart>
  }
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
    leadingChart: {
      paddingBottom: 24,
    },
    own: {
      paddingBottom: 28,
    },
    taskProblem: {
      marginTop: 12,
      color: design.destructiveInk,
      fontSize: 14,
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
