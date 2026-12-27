import { isSpace, isWordLetter } from './text-editors-letter-kinds'

// Looking ahead from every sign would take minutes for a long text of a
// stranger. So each line is walked once, from its end to its start, and every
// place remembers what comes next.
export interface LineMap {
  words: string
  // Where the next ] ends a name, the next ) an address, the next space and the
  // next backtick are. The length of the line when there is none.
  nameEnds: readonly number[]
  addressEnds: readonly number[]
  spaces: readonly number[]
  backticks: readonly number[]
  // How many times the letter stands here in a row.
  runLengths: readonly number[]
}

export interface ClosingSigns {
  sign: string
  start: number
  stop: number
  // For each place, where the next signs stand that can close.
  runPlaces: readonly number[]
  // Of three stars, the first ones end the sign that was opened last.
  isOtherSignOpen: readonly boolean[]
}

interface LineStretch {
  start: number
  stop: number
}

export function mapLine(words: string): LineMap {
  const { length } = words
  const nameEnds = new Array<number>(length).fill(length)
  const addressEnds = new Array<number>(length).fill(length)
  const spaces = new Array<number>(length).fill(length)
  const backticks = new Array<number>(length).fill(length)
  const runLengths = new Array<number>(length).fill(1)
  let place = length - 1

  while (place >= 0) {
    const letter = words.charAt(place)
    const nextPlace = place + 1

    nameEnds[place] = readPlace(nameEnds, nextPlace)
    addressEnds[place] = readPlace(addressEnds, nextPlace)
    spaces[place] = readPlace(spaces, nextPlace)
    backticks[place] = readPlace(backticks, nextPlace)

    if (letter == words.charAt(nextPlace)) {
      runLengths[place] = readPlace(runLengths, nextPlace) + 1
    }

    switch (letter) {
      case ']':
        nameEnds[place] = place
        break
      case '\\':
        nameEnds[place] = readPlace(nameEnds, nextPlace + 1)
        break
      case ')':
        addressEnds[place] = place
        break
      case ' ':
        spaces[place] = place
        break
      case '`':
        backticks[place] = place
        break
    }

    place -= 1
  }

  return { words, nameEnds, addressEnds, spaces, backticks, runLengths }
}

// Past the end of the line there is nothing more to find.
export function readPlace(places: readonly number[], place: number): number {
  return places[place] ?? places.length
}

export function mapClosingSigns(
  map: LineMap,
  { start, stop }: LineStretch,
  sign: string,
): ClosingSigns {
  const { words } = map
  const runPlaces = new Array<number>(stop - start).fill(stop)
  const isOtherSignOpen = new Array<boolean>(stop - start).fill(false)
  let place = stop - 1

  while (place >= start) {
    const runLength = readRunLength(map, place, stop)
    const isSign = words.charAt(place) == sign.charAt(0)

    if (isSign && canClose({ words, place, stop, sign, runLength })) {
      runPlaces[place - start] = place
    } else {
      let nextPlace = findSkipEnd(map, place, stop)
      let isOtherSign = false

      if (isSign) {
        nextPlace = place + runLength
        isOtherSign = runLength + sign.length == 3
      }

      const wasOpen = isOtherSignOpen[nextPlace - start] ?? false

      runPlaces[place - start] = runPlaces[nextPlace - start] ?? stop
      isOtherSignOpen[place - start] = wasOpen != isOtherSign
    }

    place -= 1
  }

  return { sign, start, stop, runPlaces, isOtherSignOpen }
}

// Where the sign stands that closes the words that begin at this place.
export function findClosingSign(
  map: LineMap,
  { sign, start, stop, runPlaces, isOtherSignOpen }: ClosingSigns,
  wordsStart: number,
): number | null {
  const runPlace = runPlaces[wordsStart - start] ?? stop

  if (runPlace >= stop) {
    return null
  }

  if (isOtherSignOpen[wordsStart - start]) {
    return runPlace + readRunLength(map, runPlace, stop) - sign.length
  }

  return runPlace
}

function readRunLength(map: LineMap, place: number, stop: number): number {
  return Math.min(readPlace(map.runLengths, place), stop - place)
}

// Signs inside code and escaped signs never close anything.
function findSkipEnd(map: LineMap, place: number, stop: number): number {
  const letter = map.words.charAt(place)

  if (letter == '\\') {
    return place + 2
  }

  if (letter == '`') {
    const codeEnd = readPlace(map.backticks, place + 1)

    if (codeEnd < stop) {
      return codeEnd + 1
    }
  }

  return place + 1
}

interface PossibleClosingSign {
  words: string
  place: number
  stop: number
  sign: string
  runLength: number
}

function canClose(possibleSign: PossibleClosingSign): boolean {
  const { words, place, stop, sign, runLength } = possibleSign

  if (runLength < sign.length || isSpace(words.charAt(place - 1))) {
    return false
  }

  // Two stars inside slanted words belong to bold words, not to the slant.
  if (sign.length == 1 && runLength == 2) {
    return false
  }

  const next = words.charAt(place + runLength)

  if (sign.startsWith('_') && place + runLength < stop && next != '') {
    return isWordLetter(next) == false
  }

  return true
}
