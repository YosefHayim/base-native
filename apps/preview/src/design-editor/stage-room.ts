import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

interface StageSize {
  width: number
  height: number
}

export const STAGE_GAP = 16
// Two pictures of components beside each other on the shelf, and the room
// between them.
export const TOOLS_WIDTH = 232

const TABS_HEIGHT = 48
const ROOM_BELOW_PHONE = 24

// The phone is as large as the stage has room for, so what is being designed is
// always the largest thing on the page.
export function measurePhoneWidth(stage: StageSize, isWide: boolean) {
  const leftGap = STAGE_GAP
  const middleGap = STAGE_GAP
  const rightGap = STAGE_GAP
  const widthWithoutGaps = stage.width - leftGap - middleGap - rightGap

  // On a small screen the buttons beside the phone take the other half, and the
  // phone stands below the tabs.
  let freeWidth = widthWithoutGaps / 2
  let freeHeight = stage.height - TABS_HEIGHT - ROOM_BELOW_PHONE

  // On a wide one the tabs end before the phone, so it gets their height too,
  // with the same room above it as below.
  if (isWide) {
    freeWidth = widthWithoutGaps - TOOLS_WIDTH
    freeHeight = stage.height - ROOM_BELOW_PHONE - ROOM_BELOW_PHONE
  }

  const widthOfFreeHeight = (freeHeight / PHONE_HEIGHT) * PHONE_WIDTH

  return Math.min(freeWidth, widthOfFreeHeight)
}
