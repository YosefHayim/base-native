import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

import type { PhoneKind } from '../phone-stage'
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

const GAP = 44
const SLIDING_GAP = 24
const NARROWEST_BESIDE = 200
const SLIDING_PART = 0.74

// The widest that the title or the command box gets, and air beside it.
const WORDS_WIDTH = 380
const GAP_BELOW_WORDS = 14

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

  const widthBeside = (room.width - GAP) / 2

  if (widthBeside >= NARROWEST_BESIDE) {
    const phoneWidth = roundToEven(readWidthOfTwo(room, wordsHeight))
    const halfStep = (phoneWidth + GAP) / 2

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
  const slidingWidth = Math.min(room.width * SLIDING_PART, widthByHeight)
  const phoneWidth = roundToEven(slidingWidth)
  const step = phoneWidth + SLIDING_GAP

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
  const widthBeside = (room.width - GAP) / 2

  if (wordsHeight == 0) {
    return Math.min(widthBeside, readPhoneWidth(room.height))
  }

  const widthBetweenWords = (room.width - WORDS_WIDTH * 2 - GAP) / 2
  const heightBelowWords = room.height - wordsHeight - GAP_BELOW_WORDS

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
