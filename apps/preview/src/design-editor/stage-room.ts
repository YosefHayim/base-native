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

// As large as the stage has room for. On a wide stage the phone stands beside
// the tabs and gets the whole height.
export function measurePhoneWidth(stage: StageSize, isWide: boolean) {
  const aroundStage = STAGE_GAP * 3
  let freeWidth = (stage.width - aroundStage) / 2
  let freeHeight = stage.height - TABS_HEIGHT - ROOM_BELOW_PHONE

  if (isWide) {
    freeWidth = stage.width - aroundStage - TOOLS_WIDTH
    freeHeight = stage.height - ROOM_BELOW_PHONE * 2
  }

  const widthOfFreeHeight = (freeHeight / PHONE_HEIGHT) * PHONE_WIDTH

  return Math.min(freeWidth, widthOfFreeHeight)
}
