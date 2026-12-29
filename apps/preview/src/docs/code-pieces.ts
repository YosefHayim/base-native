export type CodeTone = 'plain' | 'keyword' | 'string' | 'component' | 'name'

export interface CodePiece {
  start: number
  tone: CodeTone
  letters: string
}

type CodePlace = 'code' | 'tag' | 'text'

interface Walk {
  sample: string
  index: number
  place: CodePlace
  pieces: CodePiece[]
}

function isBetween(code: number, start: number, end: number) {
  if (code < start) {
    return false
  }

  if (code > end) {
    return false
  }

  return true
}

function isQuote(char: string) {
  if (char == "'") {
    return true
  }

  if (char == '"') {
    return true
  }

  if (char == '`') {
    return true
  }

  return false
}

function isWordChar(char: string) {
  if (char == '') {
    return false
  }

  const code = char.charCodeAt(0)
  const isLower = isBetween(code, 97, 122)

  if (isLower) {
    return true
  }

  const isUpper = isBetween(code, 65, 90)

  if (isUpper) {
    return true
  }

  const isDigit = isBetween(code, 48, 57)

  if (isDigit) {
    return true
  }

  return char == '_'
}

function isWordEnd(char: string) {
  return isWordChar(char) == false
}

function isKeyword(word: string) {
  const keywords = [
    'import',
    'from',
    'export',
    'function',
    'return',
    'const',
    'let',
    'type',
    'interface',
    'as',
  ]

  return keywords.includes(word)
}

function isCapitalWord(word: string) {
  const first = word[0]

  if (first == null) {
    return false
  }

  const code = first.charCodeAt(0)

  return isBetween(code, 65, 90)
}

function isTagOpen(sample: string, index: number) {
  const next = sample[index + 1] ?? ''

  if (next == '/') {
    return true
  }

  const code = next.charCodeAt(0)

  return isBetween(code, 65, 90)
}

function pickNameTone(isPascal: boolean): CodeTone {
  if (isPascal) {
    return 'component'
  }

  return 'name'
}

function pickWordTone(word: string, place: CodePlace): CodeTone {
  if (place == 'text') {
    return 'plain'
  }

  if (isKeyword(word)) {
    return 'keyword'
  }

  const isPascal = isCapitalWord(word)

  return pickNameTone(isPascal)
}

function isHighlightedTone(piece: CodePiece) {
  if (piece.tone == 'keyword') {
    return true
  }

  if (piece.tone == 'string') {
    return true
  }

  if (piece.tone == 'component') {
    return true
  }

  return false
}

function placeAfterOpen(
  place: CodePlace,
  sample: string,
  index: number,
): CodePlace {
  const opensTag = isTagOpen(sample, index)

  if (opensTag) {
    return 'tag'
  }

  return place
}

function placeAfterClose(
  place: CodePlace,
  sample: string,
  index: number,
): CodePlace {
  const previous = sample[index - 1]
  const isArrow = previous == '='

  if (isArrow) {
    return place
  }

  if (place == 'tag') {
    return 'text'
  }

  return place
}

function nextPlace(place: CodePlace, sample: string, index: number): CodePlace {
  const char = sample[index] ?? ''

  if (char == '<') {
    return placeAfterOpen(place, sample, index)
  }

  if (char == '>') {
    return placeAfterClose(place, sample, index)
  }

  return place
}

function appendPiece(walk: Walk, tone: CodeTone, letters: string) {
  const lastIndex = walk.pieces.length - 1
  const last = walk.pieces[lastIndex]

  if (last == null) {
    walk.pieces.push({ start: walk.index, tone, letters })
    return
  }

  if (last.tone == tone) {
    const joined = last.letters + letters
    const start = last.start
    const nextPiece: CodePiece = { start, tone, letters: joined }

    walk.pieces[lastIndex] = nextPiece
    return
  }

  walk.pieces.push({ start: walk.index, tone, letters })
}

function readQuote(sample: string, index: number): string {
  const quote = sample[index] ?? ''
  let end = index + 1

  while (end < sample.length) {
    const char = sample[end] ?? ''

    if (char == quote) {
      return sample.slice(index, end + 1)
    }

    if (char == '\\') {
      end += 2
      continue
    }

    end += 1
  }

  return sample.slice(index)
}

function readWord(sample: string, index: number): string {
  let end = index + 1

  while (end < sample.length) {
    const char = sample[end] ?? ''
    const ended = isWordEnd(char)

    if (ended) {
      break
    }

    end += 1
  }

  return sample.slice(index, end)
}

function takeQuote(walk: Walk) {
  const letters = readQuote(walk.sample, walk.index)

  appendPiece(walk, 'string', letters)
  walk.index += letters.length
}

function takeWord(walk: Walk) {
  const letters = readWord(walk.sample, walk.index)
  const nextLetter = walk.sample[walk.index + letters.length]
  const isFieldName = nextLetter == ':' && walk.place != 'text'

  if (isFieldName) {
    appendPiece(walk, 'name', letters)
  } else {
    const tone = pickWordTone(letters, walk.place)

    appendPiece(walk, tone, letters)
  }

  walk.index += letters.length
}

function takeMark(walk: Walk) {
  const char = walk.sample[walk.index] ?? ''

  walk.place = nextPlace(walk.place, walk.sample, walk.index)
  appendPiece(walk, 'plain', char)
  walk.index += 1
}

function takeNext(walk: Walk) {
  const char = walk.sample[walk.index] ?? ''
  const quoted = isQuote(char)

  if (quoted) {
    takeQuote(walk)
    return
  }

  const word = isWordChar(char)

  if (word) {
    takeWord(walk)
    return
  }

  takeMark(walk)
}

function scanSample(sample: string): CodePiece[] {
  const walk: Walk = {
    sample,
    index: 0,
    place: 'code',
    pieces: [],
  }

  while (walk.index < sample.length) {
    takeNext(walk)
  }

  return walk.pieces
}

function readPlainSample(sample: string): CodePiece[] {
  if (sample == '') {
    return []
  }

  return [{ start: 0, tone: 'plain', letters: sample }]
}

export function readCodePieces(sample: string): CodePiece[] {
  const pieces = scanSample(sample)
  const highlighted = pieces.find(isHighlightedTone)

  if (highlighted == null) {
    return readPlainSample(sample)
  }

  return pieces
}
