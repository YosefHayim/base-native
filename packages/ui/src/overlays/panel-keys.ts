// A menu runs from its last row to its first one, and a list stops at its ends.
// A dialog keeps the arrow keys for what is in it. Links under a button wait
// until the person goes down to them.
export type PanelKeys = 'menu' | 'list' | 'dialog' | 'links'

export type SidewaysStep = 'forward' | 'back'

interface RowStep {
  key: string
  rowCount: number
  // No row has the focus yet at -1.
  currentRow: number
  isRound: boolean
}

interface TypedWord {
  rowWords: readonly string[]
  typed: string
  currentRow: number
}

// The row that a key moves to, or null for a key that does something else.
export function readNextRow({
  key,
  rowCount,
  currentRow,
  isRound,
}: RowStep): number | null {
  const lastRow = rowCount - 1

  if (rowCount == 0) {
    return null
  }

  if (key == 'Home') {
    return 0
  }

  if (key == 'End') {
    return lastRow
  }

  if (key == 'ArrowDown') {
    return stepDown(currentRow, lastRow, isRound)
  }

  if (key == 'ArrowUp') {
    return stepUp(currentRow, lastRow, isRound)
  }

  return null
}

function stepDown(currentRow: number, lastRow: number, isRound: boolean) {
  if (currentRow < lastRow) {
    return currentRow + 1
  }

  if (isRound) {
    return 0
  }

  return lastRow
}

function stepUp(currentRow: number, lastRow: number, isRound: boolean) {
  if (currentRow > 0) {
    return currentRow - 1
  }

  if (isRound || currentRow == -1) {
    return lastRow
  }

  return 0
}

export function readSidewaysStep(
  key: string,
  isRightToLeft: boolean,
): SidewaysStep | null {
  if (key != 'ArrowLeft' && key != 'ArrowRight') {
    return null
  }

  const isForward = (key == 'ArrowRight') != isRightToLeft

  if (isForward) {
    return 'forward'
  }

  return 'back'
}

// Typed letters jump to the row that starts with them. The same letter again
// walks through every row that starts with it.
export function findTypedRow({
  rowWords,
  typed,
  currentRow,
}: TypedWord): number | null {
  const letters = [...typed.toLowerCase()]
  const isSameLetter = letters.every(function isFirstLetter(letter) {
    return letter == letters[0]
  })

  let searchedWord = letters.join('')
  let firstPlace = Math.max(currentRow, 0)

  if (isSameLetter) {
    searchedWord = letters[0] ?? ''
    firstPlace = currentRow + 1
  }

  if (searchedWord == '') {
    return null
  }

  const rows = [...rowWords.entries()]
  const rowsFromHere = [...rows.slice(firstPlace), ...rows.slice(0, firstPlace)]
  const foundRow = rowsFromHere.find(function startsWithTyped([, words]) {
    return words.trim().toLowerCase().startsWith(searchedWord)
  })

  if (foundRow == null) {
    return null
  }

  return foundRow[0]
}

export function isLetter(key: string): boolean {
  return key.length == 1
}

// The keys that open a closed list or menu from its button.
export function opensPanel(key: string): boolean {
  return key == 'ArrowDown' || key == 'ArrowUp'
}
