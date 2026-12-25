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
  const isBelow = code < start

  if (isBelow) {
    return false
  }

  const isAbove = code > end

  if (isAbove) {
    return false
  }

  return true
}

function isQuote(char: string) {
  const isSingle = char == "'"

  if (isSingle) {
    return true
  }

  const isDouble = char == '"'

  if (isDouble) {
    return true
  }

  const isBacktick = char == '`'

  if (isBacktick) {
    return true
  }

  return false
}

function isWordChar(char: string) {
  const isEmpty = char == ''

  if (isEmpty) {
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

  const isUnderscore = char == '_'

  return isUnderscore
}

function isWordEnd(char: string) {
  const isStillWord = isWordChar(char)

  return isStillWord == false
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
  const isReserved = keywords.includes(word)

  return isReserved
}

function isCapitalWord(word: string) {
  const first = word[0]
  const isMissing = first == null

  if (isMissing) {
    return false
  }

  const code = first.charCodeAt(0)

  return isBetween(code, 65, 90)
}

function isTagOpen(sample: string, index: number) {
  const next = sample[index + 1] ?? ''
  const isSlash = next == '/'

  if (isSlash) {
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
  const isText = place == 'text'

  if (isText) {
    return 'plain'
  }

  const isReserved = isKeyword(word)

  if (isReserved) {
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

  const wasTag = place == 'tag'

  if (wasTag) {
    return 'text'
  }

  return place
}

function nextPlace(place: CodePlace, sample: string, index: number): CodePlace {
  const char = sample[index] ?? ''
  const isOpenChar = char == '<'

  if (isOpenChar) {
    return placeAfterOpen(place, sample, index)
  }

  const isCloseChar = char == '>'

  if (isCloseChar) {
    return placeAfterClose(place, sample, index)
  }

  return place
}

function appendPiece(walk: Walk, tone: CodeTone, letters: string) {
  const lastIndex = walk.pieces.length - 1
  const last = walk.pieces[lastIndex]
  const isMissing = last == null

  if (isMissing) {
    walk.pieces.push({ start: walk.index, tone, letters })
    return
  }

  const isSameTone = last.tone == tone

  if (isSameTone) {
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
    const isSameQuote = char == quote

    if (isSameQuote) {
      return sample.slice(index, end + 1)
    }

    const isEscape = char == '\\'

    if (isEscape) {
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
  const isEmpty = sample == ''

  if (isEmpty) {
    return []
  }

  return [{ start: 0, tone: 'plain', letters: sample }]
}

export function readCodePieces(sample: string): CodePiece[] {
  const pieces = scanSample(sample)
  const highlighted = pieces.find(isHighlightedTone)
  const isPlainSample = highlighted == null

  if (isPlainSample) {
    return readPlainSample(sample)
  }

  return pieces
}
