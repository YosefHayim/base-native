export const SETTINGS_WIDTH = 312

// Air between the settings and what they change.
const GAP = 24

// A component that is wider than the rest of the room steps back, but only as
// far as its words can still be read.
const SMALLEST_SCALE = 0.7

interface SettingsRoomQuestion {
  roomWidth: number
  // What stands in the middle of the room: a device, two phones or a component.
  bodyWidth: number
}

export interface SettingsRoom {
  // How far everything on the middle axis glides aside, in pixels.
  shift: number
  scale: number
}

// The settings glide in over the free room beside the component. Only where
// there isn't enough of it does the component make room.
export function makeRoomForSettings({
  roomWidth,
  bodyWidth,
}: SettingsRoomQuestion): SettingsRoom {
  const freeWidth = (roomWidth - bodyWidth) / 2
  const neededWidth = SETTINGS_WIDTH + GAP

  if (freeWidth >= neededWidth) {
    return { shift: 0, scale: 1 }
  }

  const widthLeft = roomWidth - neededWidth

  if (bodyWidth <= widthLeft) {
    return { shift: Math.round(freeWidth - neededWidth), scale: 1 }
  }

  return {
    shift: Math.round(-neededWidth / 2),
    scale: Math.max(SMALLEST_SCALE, widthLeft / bodyWidth),
  }
}
