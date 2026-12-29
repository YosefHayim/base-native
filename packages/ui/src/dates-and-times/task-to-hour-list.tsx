import {
  type ComponentRef,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
} from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Text } from '../words-and-labels/text'
import type { useAgendaDrag } from './day-agenda-drag'
import type { HourTask } from './task-to-hour-rules'
import { slipSize, TaskSlip } from './task-to-hour-slip'
import type { TaskToHourWords } from './task-to-hour-words'

type ListDrag = ReturnType<typeof useAgendaDrag>

interface TaskListProps {
  tasks: readonly HourTask[]
  openCount: number
  chosenTask: HourTask | undefined
  focusedId: string | undefined
  // The place that stays open for the task in the hand.
  gapId: string | undefined
  gapRef: RefObject<ComponentRef<typeof View> | null>
  listRef: RefObject<ComponentRef<typeof View> | null>
  isBeside: boolean
  isChangeable: boolean
  isDisabled: boolean
  words: TaskToHourWords
  trayRef: ListDrag['gridRef']
  trayTouches: ListDrag['gridTouches']
  describeTouches: ListDrag['describeTouches']
  onPress: (id: string) => void
  onWebClick: (id: string) => void
  onCancel: () => void
  onGapPress: () => void
}

const SLIP_GAP = 8
const TRAY_PADDING = 8

// The tray with the tasks that have no hour yet. Above the day it is one row
// that keeps its height, so the day never jumps when a task leaves.
export function TaskList({
  tasks,
  openCount,
  chosenTask,
  focusedId,
  gapId,
  gapRef,
  listRef,
  isBeside,
  isChangeable,
  isDisabled,
  words,
  trayRef,
  trayTouches,
  describeTouches,
  onPress,
  onWebClick,
  onCancel,
  onGapPress,
}: TaskListProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const rowRef = useRef<ComponentRef<typeof ScrollView>>(null)

  const gapPlace = tasks.findIndex(function isGap(task) {
    return task.id == gapId
  })

  const showPlace = useEffectEvent(function showPlace(place: number) {
    const beforeIt = place * (slipSize.width + SLIP_GAP)

    rowRef.current?.scrollTo({
      x: beforeIt * readScrollSide(isRightToLeft),
      animated: isMotionReduced == false,
    })
  })

  const isGapNew =
    gapPlace >= 0 && gapId != null && tasks[gapPlace]?.from != null

  useEffect(
    function showOpenPlace() {
      if (isGapNew) {
        showPlace(gapPlace)
      }
    },
    [isGapNew, gapPlace],
  )

  const slips = tasks.map(function drawSlip(task) {
    const isGap = task.id == gapId
    const isChosen = task.id == chosenTask?.id

    // The slip stays behind the open place, because a browser and a phone keep
    // telling the finger's way only to the part it began on.
    return (
      <View
        key={task.id}
        ref={pickRef(isGap || isChosen, gapRef)}
        style={[looks.place, isBeside && looks.widePlace]}
      >
        {task.from == null && (
          <View style={isGap && looks.taken}>
            <TaskSlip
              isChosen={isChosen}
              isFocused={task.id == focusedId}
              isWide={isBeside}
              lengthWords={words.writeLength(task.minutes)}
              onCancel={onCancel}
              onPress={onPress}
              onWebClick={onWebClick}
              task={task}
              touches={pickTouches(task)}
            />
          </View>
        )}

        {isGap && task.from == null && <View style={looks.gap} />}

        {isGap && task.from != null && (
          <Pressable
            accessibilityRole="button"
            disabled={chosenTask == null}
            onPress={onGapPress}
            style={looks.gap}
          >
            <Text maxFontSizeMultiplier={1.1} style={looks.gapWords}>
              {words.backToList}
            </Text>
          </Pressable>
        )}
      </View>
    )
  })

  function pickTouches(task: HourTask) {
    if (isChangeable == false) {
      return null
    }

    const inList = {
      id: task.id,
      title: task.title,
      from: 0,
      to: task.minutes,
    }

    return describeTouches(inList, 'all')
  }

  return (
    <View
      style={[
        looks.column,
        isBeside && looks.columnBeside,
        isDisabled && looks.disabled,
      ]}
    >
      <View style={[looks.heading, isBeside && looks.headingBeside]}>
        <View style={looks.titleLine}>
          <Text accessibilityRole="header" style={looks.title}>
            {words.openTasks}
          </Text>
          <Text style={looks.count}>{openCount}</Text>
        </View>

        <Text
          maxFontSizeMultiplier={1.1}
          numberOfLines={pickHintLines(isBeside)}
          style={looks.hint}
        >
          {chosenTask == null && words.howToPlace}
          {chosenTask != null && words.chooseHour(chosenTask.title)}
        </Text>
      </View>

      <View ref={listRef} style={[looks.tray, isBeside && looks.trayBeside]}>
        <View ref={trayRef} style={looks.fill} {...trayTouches}>
          {isBeside && <View style={looks.slipColumn}>{slips}</View>}

          {isBeside == false && (
            <ScrollView
              contentContainerStyle={looks.slipRow}
              horizontal
              ref={rowRef}
              showsHorizontalScrollIndicator={false}
            >
              {slips}
            </ScrollView>
          )}

          {tasks.length == 0 && (
            <View style={looks.empty}>
              <Text style={looks.emptyWords}>{words.noOpenTasks}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  )
}

function pickRef<Part>(isWanted: boolean, ref: RefObject<Part>) {
  if (isWanted) {
    return ref
  }

  return undefined
}

// A browser counts below zero where reading starts on the right.
function readScrollSide(isRightToLeft: boolean): number {
  if (isRightToLeft && Platform.OS == 'web') {
    return -1
  }

  return 1
}

function pickHintLines(isBeside: boolean) {
  if (isBeside) {
    return 2
  }

  return 1
}

function describeLooks(design: Design) {
  const slipRadius = Math.min(design.radiusMedium, 8)

  const looks = StyleSheet.create({
    column: {
      gap: 10,
    },
    columnBeside: {
      width: 208,
      flexShrink: 0,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    heading: {
      gap: 2,
    },
    headingBeside: {
      height: 54,
    },
    titleLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    title: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 20,
    },
    count: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    hint: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    tray: {
      height: slipSize.height + TRAY_PADDING * 2,
      overflow: 'hidden',
      borderRadius: slipRadius + TRAY_PADDING,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      boxShadow: 'inset 0 1px 4px rgba(0, 0, 0, 0.12)',
    },
    trayBeside: {
      height: 'auto',
      minHeight: slipSize.height + TRAY_PADDING * 2,
      flexGrow: 1,
    },
    fill: {
      flexGrow: 1,
    },
    slipRow: {
      gap: SLIP_GAP,
      padding: TRAY_PADDING,
    },
    slipColumn: {
      gap: SLIP_GAP,
      padding: TRAY_PADDING,
    },
    place: {
      width: slipSize.width,
      height: slipSize.height,
    },
    widePlace: {
      width: '100%',
    },
    taken: {
      opacity: 0,
    },
    gap: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: slipRadius,
      borderCurve: 'continuous',
      backgroundColor: design.accent,
      boxShadow: `inset 0 0 0 1.5px ${design.input}, inset 0 3px 6px rgba(0, 0, 0, 0.14)`,
    },
    gapWords: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 16,
    },
    empty: {
      ...StyleSheet.absoluteFill,
      height: slipSize.height + TRAY_PADDING * 2,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
    },
    emptyWords: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
