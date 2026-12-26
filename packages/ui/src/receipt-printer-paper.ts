export interface ReceiptLine {
  id: string
  label: string
  amount?: string
  kind?: 'heading' | 'item' | 'note' | 'rule' | 'total' | 'code'
}

interface ChangedLines {
  before: readonly ReceiptLine[]
  after: readonly ReceiptLine[]
  printedCount: number
}

interface PaperEdge {
  width: number
  depth: number
}

export interface CodeBar {
  start: number
  width: number
}

export function writeReceiptText(lines: readonly ReceiptLine[]): string {
  const printedLines = lines.filter(function hasWords(line) {
    return line.kind != 'rule'
  })

  const sentences = printedLines.map(function writeLine(line) {
    if (line.amount == null) {
      return line.label
    }

    return `${line.label}, ${line.amount}`
  })

  return sentences.join('. ')
}

// Paper that is already out cannot be printed over.
export function keepsPrintedLines({
  before,
  after,
  printedCount,
}: ChangedLines): boolean {
  const printedBefore = before.slice(0, printedCount)
  const printedAfter = after.slice(0, printedCount)

  return JSON.stringify(printedBefore) == JSON.stringify(printedAfter)
}

// Even teeth along the lower edge, as a cutting blade leaves them.
export function drawZigzag({ width, depth }: PaperEdge): string {
  const toothCount = Math.max(Math.round(width / 10), 1)
  const toothWidth = width / toothCount
  const teeth = Array.from(
    { length: toothCount },
    function drawTooth(_, place) {
      const middle = (place + 0.5) * toothWidth
      const end = (place + 1) * toothWidth

      return `L${middle} ${depth}L${end} 0`
    },
  )

  return `M0 0${teeth.join('')}Z`
}

// Uneven teeth where the paper was torn off. The same every time it is drawn.
export function drawTear({ width, depth }: PaperEdge): string {
  const toothCount = Math.max(Math.round(width / 7), 1)
  const toothWidth = width / toothCount
  const teeth = Array.from(
    { length: toothCount },
    function drawTooth(_, place) {
      const unevenShare = ((place * 7) % 5) / 6
      const peak = depth * unevenShare
      const middle = (place + 0.5) * toothWidth
      const end = (place + 1) * toothWidth

      return `L${middle} ${peak}L${end} ${depth}`
    },
  )

  return `M0 ${depth}${teeth.join('')}Z`
}

// A picture of the text as bars. It looks the part but is not a scannable code.
export function listCodeBars(text: string): CodeBar[] {
  const bars: CodeBar[] = []
  let start = 0

  for (const letter of text) {
    const code = letter.charCodeAt(0)
    const barWidth = 1 + (code % 3)
    const gapWidth = 1 + (Math.floor(code / 3) % 3)
    const thinWidth = 1 + (Math.floor(code / 9) % 2)

    bars.push({ start, width: barWidth })
    start += barWidth + gapWidth
    bars.push({ start, width: thinWidth })
    start += thinWidth + 1
  }

  return bars
}
