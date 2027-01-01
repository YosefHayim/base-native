import type { PhoneKind } from '@/docs/stages/phone-stage'
import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'
import type { PhoneChoice } from './phone-choice'
import type { StageRoom } from './stage-state'

export interface PhonePlace {
  isShown: boolean
  // The middle of the phone, from the left end of the row.
  middle: number
}

interface PhonePlaces {
  phoneWidth: number
  phoneHeight: number
  // Wider than the room when the phones slide sideways.
  rowWidth: number
  places: Record<PhoneKind, PhonePlace>
}

interface PlacePhonesQuestion {
  choice: PhoneChoice
  // What is left for the phones themselves.
  room: StageRoom
  // How far the title and the command box reach down beside the phones.
  wordsHeight: number
}

// The script of a built page counts with the same numbers: see early-fit.web.tsx.
export const phoneGaps = {
  between: 44,
  whenSliding: 24,
  narrowestBeside: 200,
  slidingPart: 0.74,
  // The widest that the title or the command box gets, and air beside it.
  wordsWidth: 380,
  belowWords: 14,
}

// Until somebody chooses, both phones stand there, or one where two don't fit.
export function pickPhonesThatFit(roomWidth: number): PhoneChoice {
  if (readWidthBeside(roomWidth) >= phoneGaps.narrowestBeside) {
    return 'both'
  }

  return 'iphone'
}

function readWidthBeside(roomWidth: number) {
  return (roomWidth - phoneGaps.between) / 2
}

export function placePhones({
  choice,
  room,
  wordsHeight,
}: PlacePhonesQuestion): PhonePlaces {
  const roomMiddle = Math.round(room.width / 2)
  const widthByHeight = readPhoneWidth(room.height)

  if (choice != 'both') {
    const phoneWidth = roundToEven(Math.min(room.width, widthByHeight))
    const aside = Math.round(phoneWidth * 0.3)

    return {
      phoneWidth,
      phoneHeight: readPhoneHeight(phoneWidth),
      rowWidth: room.width,
      places: {
        iphone: placeSingle(choice == 'iphone', roomMiddle, -aside),
        android: placeSingle(choice == 'android', roomMiddle, aside),
      },
    }
  }

  if (readWidthBeside(room.width) >= phoneGaps.narrowestBeside) {
    const phoneWidth = roundToEven(readWidthOfTwo(room, wordsHeight))
    const halfStep = (phoneWidth + phoneGaps.between) / 2

    return {
      phoneWidth,
      phoneHeight: readPhoneHeight(phoneWidth),
      rowWidth: room.width,
      places: {
        iphone: { isShown: true, middle: roomMiddle - halfStep },
        android: { isShown: true, middle: roomMiddle + halfStep },
      },
    }
  }

  // Too narrow for two: the first stands in the middle and the next peeks in.
  const slidingWidth = Math.min(
    room.width * phoneGaps.slidingPart,
    widthByHeight,
  )
  const phoneWidth = roundToEven(slidingWidth)
  const step = phoneWidth + phoneGaps.whenSliding

  return {
    phoneWidth,
    phoneHeight: readPhoneHeight(phoneWidth),
    rowWidth: room.width + step,
    places: {
      iphone: { isShown: true, middle: roomMiddle },
      android: { isShown: true, middle: roomMiddle + step },
    },
  }
}

// Two phones stand between the title and the command box, or below them where
// that makes them larger.
function readWidthOfTwo(room: StageRoom, wordsHeight: number) {
  const { between, wordsWidth, belowWords } = phoneGaps
  const widthBeside = readWidthBeside(room.width)

  if (wordsHeight == 0) {
    return Math.min(widthBeside, readPhoneWidth(room.height))
  }

  const widthBetweenWords = (room.width - wordsWidth * 2 - between) / 2
  const heightBelowWords = room.height - wordsHeight - belowWords

  return Math.max(
    Math.min(widthBetweenWords, readPhoneWidth(room.height)),
    Math.min(widthBeside, readPhoneWidth(heightBelowWords)),
  )
}

// A phone that isn't chosen waits at its own side.
function placeSingle(
  isShown: boolean,
  roomMiddle: number,
  aside: number,
): PhonePlace {
  if (isShown) {
    return { isShown, middle: roomMiddle }
  }

  return { isShown, middle: roomMiddle + aside }
}

function readPhoneWidth(phoneHeight: number) {
  return (phoneHeight / PHONE_HEIGHT) * PHONE_WIDTH
}

function readPhoneHeight(phoneWidth: number) {
  return Math.round((phoneWidth / PHONE_WIDTH) * PHONE_HEIGHT)
}

// The middle of an even width is a whole pixel, which keeps thin lines sharp.
function roundToEven(width: number) {
  return Math.floor(width / 2) * 2
}
