import {
  type MarkerFrame,
  readFrameCenter,
} from '../../motion/moving-marker-shape'

interface SwitchTrack {
  trackWidth: number
  thumbSide: number
  inset: number
  isRightToLeft: boolean
}

export interface SwitchPlaces {
  off: MarkerFrame
  on: MarkerFrame
}

// Measured from the left. On is where reading ends.
export function readSwitchPlaces({
  trackWidth,
  thumbSide,
  inset,
  isRightToLeft,
}: SwitchTrack): SwitchPlaces {
  const atLeft = { left: inset, width: thumbSide }
  const atRight = { left: trackWidth - inset - thumbSide, width: thumbSide }

  if (isRightToLeft) {
    return { off: atRight, on: atLeft }
  }

  return { off: atLeft, on: atRight }
}

// 0 is off and 1 is on, so the track changes its color with the thumb.
export function readSwitchShare(places: SwitchPlaces, center: number): number {
  const offCenter = readFrameCenter(places.off)
  const onCenter = readFrameCenter(places.on)
  const share = (center - offCenter) / (onCenter - offCenter)

  return Math.min(Math.max(share, 0), 1)
}
