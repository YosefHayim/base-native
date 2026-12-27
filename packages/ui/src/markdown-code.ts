export type CodeTone =
  'plain' | 'keyword' | 'string' | 'component' | 'name' | 'comment'

export interface CodePiece {
  letters: string
  tone: CodeTone
}

interface CodeReading {
  line: string
  place: number
  commentSigns: readonly string[]
}

const LANGUAGES_WITHOUT_COLORS = ['', 'text', 'txt', 'plaintext', 'plain']
const LANGUAGES_WITH_HASH_COMMENTS = [
  'bash',
  'py',
  'python',
  'rb',
  'ruby',
  'sh',
  'shell',
  'toml',
  'yaml',
  'yml',
]
const QUOTES = ['"', "'", '`']

const KEYWORDS = new Set(
  (
    'and as async await break case catch class const continue def default elif ' +
    'else enum except export extends false finally fn for from func function ' +
    'if implements import in interface is lambda let match new nil None not ' +
    'null or pass private public raise return self static struct super switch ' +
    'this throw true True False try type undefined val var void while with ' +
    'yield SELECT FROM WHERE JOIN ON GROUP ORDER BY INSERT INTO UPDATE SET ' +
    'DELETE VALUES LIMIT AS AND OR NOT NULL'
  ).split(' '),
)

export function readCodePieces(line: string, language: string): CodePiece[] {
  const spokenLanguage = language.toLowerCase()

  if (LANGUAGES_WITHOUT_COLORS.includes(spokenLanguage)) {
    return [{ letters: line, tone: 'plain' }]
  }

  const commentSigns = pickCommentSigns(spokenLanguage)
  const pieces: CodePiece[] = []
  let place = 0

  while (place < line.length) {
    const piece = readPieceAt({ line, place, commentSigns })

    addPiece(pieces, piece)
    place += piece.letters.length
  }

  return pieces
}

function pickCommentSigns(language: string): readonly string[] {
  if (LANGUAGES_WITH_HASH_COMMENTS.includes(language)) {
    return ['#']
  }

  if (language == 'sql') {
    return ['--']
  }

  return ['//', '/*']
}

function readPieceAt({ line, place, commentSigns }: CodeReading): CodePiece {
  const letter = line.charAt(place)
  const isComment = commentSigns.some(function startsHere(sign) {
    return line.startsWith(sign, place)
  })

  if (isComment) {
    return { letters: line.slice(place), tone: 'comment' }
  }

  if (QUOTES.includes(letter)) {
    const letters = line.slice(place, findQuoteEnd(line, place))

    return { letters, tone: 'string' }
  }

  if (isNameLetter(letter) == false) {
    return { letters: letter, tone: 'plain' }
  }

  let nameEnd = place

  while (isNameLetter(line.charAt(nameEnd))) {
    nameEnd += 1
  }

  const name = line.slice(place, nameEnd)

  return { letters: name, tone: pickNameTone(name, line.charAt(nameEnd)) }
}

function findQuoteEnd(line: string, startPlace: number): number {
  const quote = line.charAt(startPlace)
  let place = startPlace + 1

  while (place < line.length) {
    if (line.charAt(place) == quote) {
      return place + 1
    }

    if (line.charAt(place) == '\\') {
      place += 1
    }

    place += 1
  }

  return line.length
}

function pickNameTone(name: string, nextLetter: string): CodeTone {
  const firstLetter = name.charAt(0)
  const isNumber = firstLetter >= '0' && firstLetter <= '9'

  if (KEYWORDS.has(name)) {
    return 'keyword'
  }

  if (isNumber) {
    return 'component'
  }

  if (nextLetter == '(') {
    return 'name'
  }

  if (firstLetter != firstLetter.toLowerCase()) {
    return 'component'
  }

  return 'plain'
}

function isNameLetter(letter: string): boolean {
  const isDigit = letter >= '0' && letter <= '9'
  const isLetter = letter.toLowerCase() != letter.toUpperCase()

  return letter != '' && (isDigit || isLetter || letter == '_' || letter == '$')
}

function addPiece(pieces: CodePiece[], piece: CodePiece) {
  const lastPiece = pieces.at(-1)

  if (lastPiece != null && lastPiece.tone == piece.tone) {
    lastPiece.letters += piece.letters
    return
  }

  pieces.push(piece)
}
