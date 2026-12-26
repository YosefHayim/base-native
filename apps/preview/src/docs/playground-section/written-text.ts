export const INDENT = 2

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'
const JSX_LETTERS = ['{', '}', '<', '>', '&', '\n']

interface WrittenGroup {
  open: string
  close: string
  pieces: readonly string[][]
  mustBreak: boolean
}

export function indentLines(lines: readonly string[], spaces = INDENT) {
  const indent = ' '.repeat(spaces)

  return lines.map(function indentLine(line) {
    return `${indent}${line}`
  })
}

export function writeQuotedText(text: string) {
  const quotedText = JSON.stringify(text)

  if (text.includes("'") && text.includes('"') == false) {
    return quotedText
  }

  const innerText = quotedText
    .slice(1, -1)
    .replaceAll('\\"', '"')
    .replaceAll("'", "\\'")

  return `'${innerText}'`
}

export function writeFieldName(fieldName: string) {
  const letters = [...fieldName.toLowerCase()]

  const isPlainName = letters.every(function isLetter(letter) {
    return LETTERS.includes(letter)
  })

  if (isPlainName) {
    return fieldName
  }

  return writeQuotedText(fieldName)
}

export function writeStringAttribute(name: string, text: string) {
  // JSX reads "&amp;" inside quotes as "&".
  const hasEntity = text.includes('&') && text.includes(';')

  if (text.includes('"') || text.includes('\n') || hasEntity) {
    return `${name}={${writeQuotedText(text)}}`
  }

  return `${name}="${text}"`
}

// `room` is how many letters still fit on a line.
export function writeJsxText(text: string, room: number): string[] {
  const hasOuterSpace = text != text.trim()

  const hasJsxLetters = JSX_LETTERS.some(function isInText(letter) {
    return text.includes(letter)
  })

  if (hasOuterSpace || hasJsxLetters) {
    return [`{${writeQuotedText(text)}}`]
  }

  const lines: string[] = []

  for (const word of text.split(' ')) {
    const lastLine = lines.at(-1)
    const longerLine = `${lastLine} ${word}`

    if (lastLine != null && longerLine.length <= room) {
      lines[lines.length - 1] = longerLine
    } else {
      lines.push(word)
    }
  }

  return lines
}

export function writeGroup(
  { open, close, pieces, mustBreak }: WrittenGroup,
  room: number,
): string[] {
  const isEveryPieceShort = pieces.every(function isOneLine(piece) {
    return piece.length == 1
  })

  if (isEveryPieceShort && mustBreak == false) {
    const shortGroup = writeShortGroup(open, close, pieces.join(', '))

    if (shortGroup.length <= room) {
      return [shortGroup]
    }
  }

  const lines: string[] = []

  for (const piece of pieces) {
    const lastLine = piece.at(-1)

    lines.push(...piece.slice(0, -1), `${lastLine},`)
  }

  return [open, ...indentLines(lines), close]
}

function writeShortGroup(open: string, close: string, content: string) {
  if (open == '{' && content != '') {
    return `{ ${content} }`
  }

  return `${open}${content}${close}`
}
