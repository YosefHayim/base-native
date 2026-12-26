import { EMOJI_LISTS, TONEABLE_EMOJI } from './emoji-picker-data'

export type EmojiSkinTone =
  'none' | 'light' | 'mediumLight' | 'medium' | 'mediumDark' | 'dark'

export interface EmojiEntry {
  emoji: string
  name: string
  words: string
}

export interface EmojiSection {
  id: string
  title: string
  entries: EmojiEntry[]
}

export interface GridRow {
  key: string
  top: number
  height: number
  // A title row has a title and no entries.
  title?: string
  entries: EmojiEntry[]
  firstPlace: number
}

export const TITLE_HEIGHT = 32
export const EMOJI_HEIGHT = 44

export const SKIN_TONES: EmojiSkinTone[] = [
  'none',
  'light',
  'mediumLight',
  'medium',
  'mediumDark',
  'dark',
]

const TONE_MARKS: Record<EmojiSkinTone, string> = {
  none: '',
  light: '\u{1F3FB}',
  mediumLight: '\u{1F3FC}',
  medium: '\u{1F3FD}',
  mediumDark: '\u{1F3FE}',
  dark: '\u{1F3FF}',
}

// Asks for the colourful drawing; a tone mark takes its place.
const PICTURE_MARK = '\uFE0F'

export function readEntries(list: string) {
  return list.split('|').map(function toEntry(line): EmojiEntry {
    const space = line.indexOf(' ')
    const words = line.slice(space + 1)
    const [name = words] = words.split(',')

    return { emoji: line.slice(0, space), name, words }
  })
}

export const EVERY_EMOJI = Object.values(EMOJI_LISTS).flatMap(readEntries)

export function takesSkinTone(emoji: string) {
  return TONEABLE_EMOJI.includes(emoji)
}

export function applySkinTone(emoji: string, tone: EmojiSkinTone) {
  if (tone == 'none' || !takesSkinTone(emoji)) {
    return emoji
  }

  return emoji.replace(PICTURE_MARK, '') + TONE_MARKS[tone]
}

export function removeSkinTone(emoji: string) {
  for (const toneable of TONEABLE_EMOJI) {
    const isSame = SKIN_TONES.some(function makesTheSame(tone) {
      return applySkinTone(toneable, tone) == emoji
    })

    if (isSame) {
      return toneable
    }
  }

  return emoji
}

// The newest choice goes first and is listed once.
export function rememberEmoji(recent: string[], emoji: string) {
  const others = recent.filter(function isOther(earlier) {
    return earlier != emoji
  })

  return [emoji, ...others].slice(0, 16)
}

// Every word typed has to start one of the words of the emoji.
export function searchEmoji(query: string) {
  const wanted = query.trim().toLowerCase().split(' ')

  return EVERY_EMOJI.filter(function matches(entry) {
    const known = entry.words.replaceAll(',', '').split(' ')

    return wanted.every(function startsAWord(start) {
      return known.some(function startsWithIt(word) {
        return word.startsWith(start)
      })
    })
  })
}

export function layoutRows(sections: EmojiSection[], columns: number) {
  const rows: GridRow[] = []
  let top = 0
  let firstPlace = 0

  for (const section of sections) {
    rows.push({
      key: section.id,
      top,
      height: TITLE_HEIGHT,
      title: section.title,
      entries: [],
      firstPlace,
    })
    top += TITLE_HEIGHT

    const rowCount = Math.ceil(section.entries.length / columns)

    for (const row of Array(rowCount).keys()) {
      const start = row * columns
      const entries = section.entries.slice(start, start + columns)

      rows.push({
        key: `${section.id}-${row}`,
        top,
        height: EMOJI_HEIGHT,
        entries,
        firstPlace,
      })
      top += EMOJI_HEIGHT
      firstPlace += entries.length
    }
  }

  return rows
}

interface Window {
  scrollTop: number
  height: number
}

export function findNearRows(rows: GridRow[], { scrollTop, height }: Window) {
  const margin = height

  return rows.filter(function isNear(row) {
    const bottom = row.top + row.height

    return (
      bottom >= scrollTop - margin && row.top <= scrollTop + height + margin
    )
  })
}

export function findCurrentSection(rows: GridRow[], scrollTop: number) {
  const passedTitles = rows.filter(function isPassedTitle(row) {
    return row.title != null && row.top <= scrollTop + 1
  })

  return passedTitles.at(-1)?.key
}

interface Step {
  place: number
  key: string
  isRightToLeft?: boolean
}

// Up and down keep the column, also across a title and a short last row.
export function movePlace(
  rows: GridRow[],
  { place, key, isRightToLeft = false }: Step,
) {
  let onwardKey = 'ArrowRight'
  let backKey = 'ArrowLeft'

  if (isRightToLeft) {
    onwardKey = 'ArrowLeft'
    backKey = 'ArrowRight'
  }

  const emojiRows = rows.filter(function hasEmoji(row) {
    return row.entries.length > 0
  })
  const rowIndex = emojiRows.findIndex(function holdsPlace(row) {
    return place < row.firstPlace + row.entries.length
  })
  const row = emojiRows[rowIndex]
  const last = emojiRows.at(-1)

  if (row == null || last == null) {
    return place
  }

  if (key == onwardKey) {
    return Math.min(place + 1, last.firstPlace + last.entries.length - 1)
  }

  if (key == backKey) {
    return Math.max(place - 1, 0)
  }

  let step = 1

  if (key == 'ArrowUp') {
    step = -1
  }

  const nextRow = emojiRows[rowIndex + step]

  if (nextRow == null) {
    return place
  }

  const column = place - row.firstPlace

  return nextRow.firstPlace + Math.min(column, nextRow.entries.length - 1)
}
