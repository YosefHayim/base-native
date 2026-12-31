// Ticks at once, and takes the tick back when the app couldn't save it.
import { useRef, useState } from 'react'

import type { ScreenAnswer } from '../../hooks/use-screen-send'
import {
  answerPress,
  type DashboardTask,
  forgetPress,
  hearTheApp,
  listDoneTasks,
  type PressedTasks,
} from '../dashboard-screen/parts'

export type SaveTask = (
  taskId: string,
  isDone: boolean,
) => ScreenAnswer | Promise<ScreenAnswer>

interface DoneTasksSettings {
  // Null while a list of tasks is still missing.
  tasks: readonly DashboardTask[] | null
  onTaskDone: SaveTask | undefined
  failedMessage: string
}

export function useDoneTasks({
  tasks,
  onTaskDone,
  failedMessage,
}: DoneTasksSettings) {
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
