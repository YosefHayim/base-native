export interface ScreenFrame {
  left: number
  top: number
  width: number
  height: number
}

interface MenuRequest {
  button: ScreenFrame
  menuHeight: number
  screenWidth: number
  screenHeight: number
  isRightToLeft: boolean
}

export interface MenuPlace {
  left: number
  top: number
  width: number
  maxHeight: number
  opensUp: boolean
}

interface NextRowRequest {
  key: string
  currentRow: number
  isDisabledByRow: readonly boolean[]
}

const MENU_GAP = 6
const SCREEN_MARGIN = 12
const NARROWEST_MENU = 220
const WIDEST_MENU = 320

// Under the button where its menu half ends, or over it when there is more room.
export function placeMenu({
  button,
  menuHeight,
  screenWidth,
  screenHeight,
  isRightToLeft,
}: MenuRequest): MenuPlace {
  const widestOnScreen = screenWidth - SCREEN_MARGIN * 2
  const wishedWidth = Math.max(button.width, NARROWEST_MENU)
  const width = Math.min(wishedWidth, WIDEST_MENU, widestOnScreen)

  let wishedLeft = button.left + button.width - width

  if (isRightToLeft) {
    wishedLeft = button.left
  }

  const furthestLeft = screenWidth - SCREEN_MARGIN - width
  const left = Math.max(Math.min(wishedLeft, furthestLeft), SCREEN_MARGIN)

  const buttonBottom = button.top + button.height
  const roomBelow = screenHeight - buttonBottom - MENU_GAP - SCREEN_MARGIN
  const roomAbove = button.top - MENU_GAP - SCREEN_MARGIN
  const opensUp = menuHeight > roomBelow && roomAbove > roomBelow

  if (opensUp) {
    const shownHeight = Math.min(menuHeight, roomAbove)

    return {
      left,
      top: button.top - MENU_GAP - shownHeight,
      width,
      maxHeight: roomAbove,
      opensUp,
    }
  }

  return {
    left,
    top: buttonBottom + MENU_GAP,
    width,
    maxHeight: roomBelow,
    opensUp,
  }
}

// The row the arrow keys go to. Rows that can't be chosen are passed by.
export function pickNextRow({
  key,
  currentRow,
  isDisabledByRow,
}: NextRowRequest): number | null {
  const openRows = [...isDisabledByRow.keys()].filter(function isOpen(row) {
    return isDisabledByRow[row] == false
  })

  const firstRow = openRows[0] ?? null
  const lastRow = openRows.at(-1) ?? null

  switch (key) {
    case 'Home':
      return firstRow

    case 'End':
      return lastRow

    case 'ArrowDown': {
      const laterRow = openRows.find(function isLater(row) {
        return row > currentRow
      })

      return laterRow ?? firstRow
    }

    case 'ArrowUp': {
      const earlierRow = openRows.findLast(function isEarlier(row) {
        return row < currentRow
      })

      return earlierRow ?? lastRow
    }

    default:
      return null
  }
}
