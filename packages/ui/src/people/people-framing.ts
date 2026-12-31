import { useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'

// Head and shoulders on the sheet of a drawing. More is drawn around it.
export interface PersonFrame {
  left: number
  top: number
  width: number
  height: number
}

interface PictureRoom {
  width: number
  height: number
}

// The same rule for a drawing: all of the frame is in, in the middle, and it
// stands on the lower edge.
export const PERSON_IN_PICTURE = 'xMidYMax meet'

// Head and shoulders always fit in, and the room goes on around them, however
// wide the picture is.
export function placePersonInPicture(frame: PersonFrame, room: PictureRoom) {
  const unit = Math.min(room.width / frame.width, room.height / frame.height)

  return {
    // One unit of the sheet in points.
    unit,
    left: (room.width - frame.width * unit) / 2,
    top: room.height - frame.height * unit,
  }
}

export function writeViewBox(frame: PersonFrame): string {
  return `${frame.left} ${frame.top} ${frame.width} ${frame.height}`
}

// Layers that turn need to know where a place of the sheet is in the picture.
export function usePersonFraming(frame: PersonFrame) {
  const [room, setRoom] = useState({ width: 0, height: 0 })
  const place = placePersonInPicture(frame, room)

  function measureRoom({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    setRoom({ width, height })
  }

  // Numbers, not a text: React Native before Expo 58 reads "45.2px" as 2 points.
  function placeOrigin(sheetLeft: number, sheetTop: number): number[] {
    const originLeft = place.left + (sheetLeft - frame.left) * place.unit
    const originTop = place.top + (sheetTop - frame.top) * place.unit

    return [originLeft, originTop, 0]
  }

  return { unit: place.unit, placeOrigin, measureRoom }
}
