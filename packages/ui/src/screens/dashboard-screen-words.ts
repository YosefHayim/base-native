import type { SharedWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import type { TaskWords } from './dashboard-screen-tasks'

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

export const englishDashboardScreenWords = {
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

// The words of the screen and of each of its areas.
export function useDashboardWords(
  passedWords: Partial<DashboardWords> | undefined,
) {
  return useWords('dashboardScreen', englishDashboardScreenWords, passedWords)
}
