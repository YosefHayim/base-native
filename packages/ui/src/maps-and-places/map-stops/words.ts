// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    mapStops: MapStopsWords
  }
}

export interface MapStopsWords {
  count: (count: number) => string
  ends: (time: string) => string
  tooLate: (count: number) => string
  closes: (time: string) => string
  away: (duration: string) => string
  minutes: (minutes: number) => string
  hours: (hours: number) => string
  hoursAndMinutes: (hours: number, minutes: number) => string
  list: string
  showList: string
  hideList: string
  moveUp: string
  moveDown: string
}

export const englishMapStopsWords = {
  count(count: number) {
    if (count == 1) {
      return '1 stop'
    }

    return `${count} stops`
  },
  ends(time: string) {
    return `Done at ${time}`
  },
  tooLate(count: number) {
    if (count == 1) {
      return '1 stop too late'
    }

    return `${count} stops too late`
  },
  closes(time: string) {
    return `Closes ${time}`
  },
  away(duration: string) {
    return `${duration} away`
  },
  minutes(minutes: number) {
    return `${minutes} min`
  },
  hours(hours: number) {
    return `${hours} h`
  },
  hoursAndMinutes(hours: number, minutes: number) {
    return `${hours} h ${minutes} min`
  },
  // Only heard, with a screen reader.
  list: 'Stops',
  showList: 'Show all stops',
  hideList: 'Show the map',
  moveUp: 'Move up',
  moveDown: 'Move down',
}
