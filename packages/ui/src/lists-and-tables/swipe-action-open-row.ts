// One app has one open row, as in a mail app.
const openRow: { close: (() => void) | null } = { close: null }

export function closeOtherOpenRow(closeThisRow: () => void) {
  const closeOpenRow = openRow.close

  openRow.close = closeThisRow

  if (closeOpenRow != null && closeOpenRow != closeThisRow) {
    closeOpenRow()
  }
}

// For a row that leaves the screen.
export function forgetOpenRow(closeThisRow: () => void) {
  if (openRow.close == closeThisRow) {
    openRow.close = null
  }
}
