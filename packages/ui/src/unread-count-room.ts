import { writeUnreadCount } from './unread-count-words'

interface CountRoom {
  left: number
  right: number
  overhang: number
  screenWidth: number
  isRightToLeft: boolean
}

// How far a count reaches over the button's edge, by its number of characters.
export function readCountOverhang(count: number): number {
  const characterCount = writeUnreadCount(count).length

  switch (characterCount) {
    case 1:
      return 5

    case 2:
      return 16

    default:
      return 25
  }
}

export function hasRoomBeside({
  left,
  right,
  overhang,
  screenWidth,
  isRightToLeft,
}: CountRoom): boolean {
  if (isRightToLeft) {
    return left >= overhang
  }

  return right + overhang <= screenWidth
}
