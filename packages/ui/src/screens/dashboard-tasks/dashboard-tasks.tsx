import type { StyleProp, ViewStyle } from 'react-native'

import { HeadedPart } from '../dashboard-headed-part'
import type { DashboardTask, DoneTasks } from '../dashboard-screen/parts'
import { type FinishTask, NextTask, TaskLines } from '../dashboard-screen/tasks'
import {
  type DashboardWords,
  useDashboardWords,
} from '../dashboard-screen/words'

interface DashboardTasksProps {
  tasks: readonly DashboardTask[]
  title?: string | undefined
  // The next task is large, with its button, and the others wait below it.
  leading?: boolean
  // What was ticked a moment ago and isn't in the tasks yet.
  doneTasks?: DoneTasks
  // Without it, tasks can be opened but not ticked.
  onFinish?: FinishTask | undefined
  words?: Partial<DashboardWords> | undefined
  style?: StyleProp<ViewStyle>
}

export function DashboardTasks({
  tasks,
  title,
  leading = false,
  doneTasks = NOTHING_PRESSED,
  onFinish,
  words: passedWords,
  style,
}: DashboardTasksProps) {
  const words = useDashboardWords(passedWords)

  if (tasks.length == 0) {
    return null
  }

  return (
    <HeadedPart title={title} style={style}>
      {leading && (
        <NextTask
          doneTasks={doneTasks}
          tasks={tasks}
          words={words}
          onFinish={onFinish}
        />
      )}

      {leading == false && (
        <TaskLines
          doneTasks={doneTasks}
          tasks={tasks}
          words={words}
          onFinish={onFinish}
        />
      )}
    </HeadedPart>
  )
}

const NOTHING_PRESSED: DoneTasks = {}
