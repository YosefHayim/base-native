// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    seatMap: SeatMapWords
  }
}

export interface SeatMapWords {
  stage: string
  rowName: (row: string) => string
  seatName: (seat: string) => string
  free: string
  taken: string
  chosen: string
  extraLegroom: string
  wheelchairPlace: string
  closer: string
  wholeRoom: string
  noMoreSeats: string
  noRoomTogether: string
}

export const englishSeatMapWords = {
  stage: 'Stage',
  free: 'free',
  taken: 'taken',
  chosen: 'chosen',
  extraLegroom: 'extra legroom',
  wheelchairPlace: 'wheelchair place',
  closer: 'Closer',
  wholeRoom: 'Whole room',
  noMoreSeats: 'No more seats can be chosen',
  noRoomTogether: 'No free seats together here',
  // Only heard, with a screen reader.
  rowName(row: string) {
    return `Row ${row}`
  },
  seatName(seat: string) {
    return `seat ${seat}`
  },
}

// The app's own word stands before the name of the row or the seat.
export function writeAfter(word: string | undefined) {
  if (word == null) {
    return undefined
  }

  return function writeName(name: string) {
    return `${word} ${name}`
  }
}
