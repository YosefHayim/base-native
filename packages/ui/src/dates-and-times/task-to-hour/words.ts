// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    taskToHour: typeof englishTaskToHourWords
  }
}

export const englishTaskToHourWords = {
  openTasks: 'Open tasks',
  howToPlace: 'Drag one onto the day, or press it and pick an hour',
  chooseHour(title: string) {
    return `Pick an hour for ${title}`
  },
  noOpenTasks: 'Every task has its hour',
  backToList: 'Back to the list',
  writeLength(minutes: number) {
    const hours = Math.floor(minutes / 60)
    const minutesLeft = minutes % 60

    if (hours == 0) {
      return `${minutesLeft} min`
    }

    if (minutesLeft == 0) {
      return `${hours} h`
    }

    return `${hours} h ${minutesLeft} min`
  },
  // Only heard, with a screen reader.
  backInList(title: string) {
    return `${title} is back in the list`
  },
}

export type TaskToHourWords = typeof englishTaskToHourWords
