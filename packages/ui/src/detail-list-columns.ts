// The first column is read to its end before the second one, so on a narrow
// screen, where the second goes below the first, the order stays the same.
export function splitIntoColumns<Row>(rows: readonly Row[]) {
  const firstColumnLength = Math.ceil(rows.length / 2)
  const firstColumn = rows.slice(0, firstColumnLength)
  const secondColumn = rows.slice(firstColumnLength)

  return [firstColumn, secondColumn] as const
}
