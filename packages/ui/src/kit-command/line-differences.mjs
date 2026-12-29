const LINES_AROUND_A_CHANGE = 3

// The lines of two files as one list: { change, text }, where a change is
// 'same', 'removed' (only in the first) or 'added' (only in the second).
export function compareLines(firstContent, secondContent) {
  const firstLines = splitLines(firstContent)
  const secondLines = splitLines(secondContent)
  const sameAfter = countSameLinesAfter(firstLines, secondLines)

  const lines = []
  let first = 0
  let second = 0

  while (first < firstLines.length || second < secondLines.length) {
    const isSame =
      first < firstLines.length && firstLines[first] == secondLines[second]

    // Leaving out the line that costs fewer of the same lines later.
    const isRemoved =
      second == secondLines.length ||
      (first < firstLines.length &&
        sameAfter[first + 1][second] >= sameAfter[first][second + 1])

    if (isSame) {
      lines.push({ change: 'same', text: firstLines[first] })
      first += 1
      second += 1
    } else if (isRemoved) {
      lines.push({ change: 'removed', text: firstLines[first] })
      first += 1
    } else {
      lines.push({ change: 'added', text: secondLines[second] })
      second += 1
    }
  }

  return lines
}

// Windows ends its lines in another way, which is no change of a person.
function splitLines(content) {
  return content.replaceAll('\r\n', '\n').split('\n')
}

// sameAfter[first][second] is how many lines the rest of both files can share,
// from these two lines on. It is filled from the end to the start.
function countSameLinesAfter(firstLines, secondLines) {
  const sameAfter = Array.from(
    { length: firstLines.length + 1 },
    function makeRow() {
      return new Uint32Array(secondLines.length + 1)
    },
  )

  for (const [first, firstLine] of [...firstLines.entries()].reverse()) {
    for (const [second, secondLine] of [...secondLines.entries()].reverse()) {
      if (firstLine == secondLine) {
        sameAfter[first][second] = sameAfter[first + 1][second + 1] + 1
      } else {
        sameAfter[first][second] = Math.max(
          sameAfter[first + 1][second],
          sameAfter[first][second + 1],
        )
      }
    }
  }

  return sameAfter
}

// Only the changes and three lines around each, in blocks. Every block starts
// with the number of its first line in the first file.
export function listChangedBlocks(lines) {
  const blocks = []
  let lineNumber = 1
  let lastShown = null

  for (const [position, line] of lines.entries()) {
    if (isNearAChange(lines, position)) {
      if (lastShown == null || lastShown < position - 1) {
        blocks.push({ firstLine: lineNumber, lines: [] })
      }

      blocks.at(-1).lines.push(line)
      lastShown = position
    }

    if (line.change != 'added') {
      lineNumber += 1
    }
  }

  return blocks
}

function isNearAChange(lines, position) {
  const start = Math.max(0, position - LINES_AROUND_A_CHANGE)
  const linesAround = lines.slice(start, position + LINES_AROUND_A_CHANGE + 1)

  return linesAround.some(function isChanged({ change }) {
    return change != 'same'
  })
}
