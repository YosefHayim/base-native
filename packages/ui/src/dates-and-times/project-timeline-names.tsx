import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { HEAD_HEIGHT } from './project-timeline-grid'
import type { TimelineRow, TimelineTask } from './project-timeline-tasks'
import type { ProjectTimelineLabels } from './project-timeline-words'

export const GROUP_HEIGHT = 36
export const NARROW_NAME_HEIGHT = 26

const NAMES_WIDTH = 184

interface TimelineNamesProps {
  rows: readonly TimelineRow[]
  rowTops: readonly number[]
  rowsHeight: number
  taskHeight: number
  isNarrow: boolean
  labels: ProjectTimelineLabels
  // Where a held task would land. It stands beside its name.
  heldTaskId: string | undefined
  heldWords: string
  readDaysTooEarly: (id: string) => number
  onPress: (day: Date) => void
}

// The names stay while the time scrolls. On a phone they lie above their bars.
export function TimelineNames({
  rows,
  rowTops,
  rowsHeight,
  taskHeight,
  isNarrow,
  labels,
  heldTaskId,
  heldWords,
  readDaysTooEarly,
  onPress,
}: TimelineNamesProps) {
  const looks = useLooks(describeLooks)

  function readHeldWords(id: string) {
    if (id == heldTaskId) {
      return heldWords
    }

    return ''
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        looks.names,
        isNarrow && looks.namesAbove,
        { height: HEAD_HEIGHT + rowsHeight },
      ]}
    >
      {rows.map(function drawName(row, position) {
        const top = HEAD_HEIGHT + (rowTops[position] ?? 0)

        if (row.kind == 'group') {
          return (
            <View
              key={`${row.name} ${top}`}
              pointerEvents="none"
              style={[looks.groupRow, { top }]}
            >
              <Text
                numberOfLines={1}
                style={[looks.groupName, isNarrow && looks.groupNameAbove]}
              >
                {row.name}
              </Text>
            </View>
          )
        }

        return (
          <TaskName
            daysTooEarly={readDaysTooEarly(row.task.id)}
            heldWords={readHeldWords(row.task.id)}
            height={taskHeight}
            isNarrow={isNarrow}
            key={row.task.id}
            labels={labels}
            onPress={onPress}
            task={row.task}
            top={top}
          />
        )
      })}
    </View>
  )
}

interface TaskNameProps {
  task: TimelineTask
  top: number
  height: number
  isNarrow: boolean
  daysTooEarly: number
  heldWords: string
  labels: ProjectTimelineLabels
  onPress: (day: Date) => void
}

// A press brings the bar into sight.
function TaskName({
  task,
  top,
  height,
  isNarrow,
  daysTooEarly,
  heldWords,
  labels,
  onPress,
}: TaskNameProps) {
  const looks = useLooks(describeLooks)
  let detail = task.person ?? ''

  if (daysTooEarly > 0) {
    detail = labels.tooEarly(daysTooEarly)
  }

  if (heldWords != '') {
    detail = heldWords
  }

  function showTask() {
    onPress(task.from)
  }

  return (
    <Pressable
      accessibilityLabel={labels.showTask(task.title)}
      accessibilityRole="button"
      hitSlop={{ top: 4, bottom: 4 }}
      onPress={showTask}
      style={[looks.name, { top, height }, isNarrow && looks.nameAbove]}
    >
      <Text aria-hidden numberOfLines={1} style={looks.nameWords}>
        {task.title}
      </Text>
      {detail != '' && (
        <Text
          aria-hidden
          numberOfLines={1}
          style={[looks.detail, daysTooEarly > 0 && looks.earlyDetail]}
        >
          {detail}
        </Text>
      )}
    </Pressable>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    names: {
      width: NAMES_WIDTH,
      borderEndWidth: 1,
      borderEndColor: design.border,
    },
    namesAbove: {
      position: 'absolute',
      top: 0,
      start: 0,
      width: '100%',
      borderEndWidth: 0,
    },
    groupRow: {
      position: 'absolute',
      start: 0,
      height: GROUP_HEIGHT,
      justifyContent: 'flex-end',
      paddingBottom: 6,
    },
    groupName: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
    },
    groupNameAbove: {
      paddingEnd: 6,
      backgroundColor: design.background,
    },
    name: {
      position: 'absolute',
      start: 0,
      width: '100%',
      alignItems: 'flex-start',
      justifyContent: 'center',
      paddingEnd: 12,
      borderBottomWidth: 1,
      borderBottomColor: design.border,
      cursor: 'pointer',
    },
    nameAbove: {
      width: 'auto',
      maxWidth: '100%',
      height: NARROW_NAME_HEIGHT - 6,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: 8,
      marginTop: 5,
      paddingEnd: 6,
      borderBottomWidth: 0,
      borderRadius: 4,
      // The lines between the tasks pass behind the words.
      backgroundColor: design.background,
    },
    nameWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
      letterSpacing: -0.1,
      lineHeight: 18,
    },
    detail: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 16,
    },
    earlyDetail: {
      flexShrink: 0,
      color: design.destructiveInk,
      fontWeight: '500',
    },
  })

  return looks
}

prepareLooks(describeLooks)
