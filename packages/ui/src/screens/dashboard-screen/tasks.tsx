import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { CheckCircleIcon } from '../../icons/single/check-circle-glyph'
import { CheckIcon } from '../../icons/single/check-glyph'
import { Text } from '../../words-and-labels/text/text'
import { ScreenButton } from '../screen-button'
import { ScreenRowArrow } from '../screen-row'
import {
  type DashboardTask,
  type DoneTasks,
  foldDoneTasks,
  isTaskDone,
  pickNextTask,
} from './parts'

export interface TaskWords {
  finishTask: string
  open: string
  late: string
  allDone: string
  // The line that the finished tasks fold into.
  doneTasks: (count: number) => string
}

export type FinishTask = (taskId: string, isDone: boolean) => void

interface TasksProps {
  tasks: readonly DashboardTask[]
  doneTasks: DoneTasks
  words: TaskWords
  // Without it, tasks can be opened but not ticked.
  onFinish: FinishTask | undefined
}

interface TaskLinesProps extends TasksProps {
  isLeading?: boolean
}

export function TaskLines({
  tasks,
  doneTasks,
  words,
  onFinish,
  isLeading = false,
}: TaskLinesProps) {
  const styles = useStyles(createStyles)
  const [isFoldOpen, setIsFoldOpen] = useState(false)
  const { shownTasks, foldedTasks } = foldDoneTasks(tasks, doneTasks, isLeading)

  function showTask(task: DashboardTask) {
    return (
      <TaskLine
        isDone={isTaskDone(task, doneTasks)}
        key={task.id}
        task={task}
        words={words}
        onFinish={onFinish}
      />
    )
  }

  function pickFoldLook({ pressed }: PressableStateCallbackType) {
    return [styles.fold, pressed && styles.pressed]
  }

  return (
    <>
      {shownTasks.map(showTask)}

      {foldedTasks.length > 0 && (
        <Pressable
          accessibilityLabel={words.doneTasks(foldedTasks.length)}
          accessibilityRole="button"
          aria-expanded={isFoldOpen}
          style={pickFoldLook}
          onPress={function openOrClose() {
            setIsFoldOpen(isFoldOpen == false)
          }}
        >
          <View style={styles.foldLine} />
          <Text style={styles.foldWords}>
            {words.doneTasks(foldedTasks.length)}
          </Text>
          <ScreenRowArrow open={isFoldOpen} />
        </Pressable>
      )}

      {isFoldOpen && foldedTasks.map(showTask)}
    </>
  )
}

// The next task is large with its button, and the others wait below it. What is
// done folds away, and can be taken back from there.
export function NextTask({ tasks, doneTasks, words, onFinish }: TasksProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const nextTask = pickNextTask(tasks, doneTasks)
  const otherTasks = tasks.filter(function isOther(task) {
    return task != nextTask
  })

  return (
    <View>
      {nextTask != null && (
        <View style={styles.next}>
          <Text style={styles.nextTitle}>{nextTask.title}</Text>
          <TaskWhy isLarge={true} task={nextTask} words={words} />

          <View style={styles.buttons}>
            {onFinish != null && (
              <View style={styles.button}>
                <ScreenButton
                  label={words.finishTask}
                  onPress={function finishNext() {
                    onFinish(nextTask.id, true)
                  }}
                />
              </View>
            )}
            {nextTask.onPress != null && (
              <View style={styles.button}>
                <ScreenButton
                  label={words.open}
                  variant="outline"
                  onPress={nextTask.onPress}
                />
              </View>
            )}
          </View>
        </View>
      )}

      {nextTask == null && (
        <View accessibilityLiveRegion="polite" style={styles.allDone}>
          <View style={styles.allDoneSign}>
            <CheckCircleIcon
              color={design.foreground}
              height={40}
              strokeWidth={1.25}
              width={40}
            />
          </View>
          <Text style={styles.nextTitle}>{words.allDone}</Text>
        </View>
      )}

      <TaskLines
        doneTasks={doneTasks}
        isLeading={true}
        tasks={otherTasks}
        words={words}
        onFinish={onFinish}
      />
    </View>
  )
}

interface TaskWhyProps {
  task: DashboardTask
  words: TaskWords
  isLarge?: boolean
}

function TaskWhy({ task, words, isLarge = false }: TaskWhyProps) {
  const styles = useStyles(createStyles)
  const { line, late: isLate = false } = task

  if (line == null && isLate == false) {
    return null
  }

  return (
    <Text style={[styles.why, isLarge && styles.whyLarge]}>
      {isLate && <Text style={styles.late}>{words.late}</Text>}
      {isLate && line != null && ' · '}
      {line}
    </Text>
  )
}

interface TaskLineProps {
  task: DashboardTask
  isDone: boolean
  words: TaskWords
  onFinish: FinishTask | undefined
}

function TaskLine({ task, isDone, words, onFinish }: TaskLineProps) {
  const styles = useStyles(createStyles)
  const spokenParts = [task.title]

  if (task.late == true && isDone == false) {
    spokenParts.push(words.late)
  }

  if (task.line != null) {
    spokenParts.push(task.line)
  }

  const taskWords = (
    <>
      <View style={styles.words}>
        <Text style={[styles.title, isDone && styles.titleDone]}>
          {task.title}
        </Text>
        {isDone == false && <TaskWhy task={task} words={words} />}
      </View>
      {task.onPress != null && <ScreenRowArrow />}
    </>
  )

  function pickWordsLook({ pressed }: PressableStateCallbackType) {
    return [styles.lineWords, pressed && styles.pressed]
  }

  return (
    <View style={styles.line}>
      {onFinish != null && (
        <Pressable
          accessibilityLabel={task.title}
          accessibilityRole="checkbox"
          aria-checked={isDone}
          style={styles.check}
          onPress={function pressCheck() {
            onFinish(task.id, isDone == false)
          }}
        >
          <CheckSign isDone={isDone} />
        </Pressable>
      )}

      {task.onPress == null && (
        <View style={styles.lineWords}>{taskWords}</View>
      )}

      {task.onPress != null && (
        <Pressable
          accessibilityLabel={spokenParts.join(', ')}
          accessibilityRole="button"
          style={pickWordsLook}
          onPress={task.onPress}
        >
          {taskWords}
        </Pressable>
      )}
    </View>
  )
}

interface CheckSignProps {
  isDone: boolean
}

function CheckSign({ isDone }: CheckSignProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.sign, isDone && styles.signDone]}>
      {isDone && (
        <CheckIcon
          color={design.primaryForeground}
          height={16}
          strokeWidth={2.25}
          width={16}
        />
      )}
    </View>
  )
}

const SIGN_SIDE = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    next: {
      paddingBottom: 28,
    },
    nextTitle: {
      color: design.foreground,
      fontSize: 34,
      fontWeight: '700',
      letterSpacing: -1,
      lineHeight: 40,
    },
    buttons: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 24,
    },
    button: {
      flex: 1,
    },
    // The empty edge of the drawing hangs out, so its circle starts with the words.
    allDoneSign: {
      marginStart: -4,
    },
    allDone: {
      gap: 16,
      paddingBottom: 28,
    },
    why: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    whyLarge: {
      marginTop: 8,
      fontSize: 16,
      lineHeight: 23,
    },
    late: {
      color: design.destructiveInk,
      fontWeight: '600',
    },
    line: {
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'stretch',
      borderTopWidth: 1,
      borderColor: design.border,
    },
    fold: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      marginHorizontal: -8,
      paddingHorizontal: 8,
      ...drawInsideRing(design.radiusMedium, 2),
    },
    // Apart from the row, so the round corners of its ring don't bend it.
    foldLine: {
      position: 'absolute',
      top: 0,
      start: 8,
      end: 8,
      height: 1,
      backgroundColor: design.border,
    },
    foldWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    // The circle stands at the edge of the page, and the touch reaches past it.
    check: {
      width: TOUCH_SIDE,
      justifyContent: 'center',
      paddingVertical: 10,
    },
    sign: {
      width: SIGN_SIDE,
      height: SIGN_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.mutedForeground,
      borderRadius: SIGN_SIDE / 2,
    },
    signDone: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    lineWords: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 10,
      marginHorizontal: -8,
      paddingHorizontal: 8,
      ...drawInsideRing(design.radiusMedium, 2),
    },
    pressed: {
      opacity: 0.55,
    },
    words: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    titleDone: {
      color: design.mutedForeground,
      textDecorationLine: 'line-through',
    },
  })

  return styles
}

prepareStyles(createStyles)
