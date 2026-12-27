export type UnreadMark = 'count' | 'dot' | 'plain'

// Gets the exact number, or null when there is only a dot.
export type DescribeUnread = (count: number | null) => string

interface UnreadWords {
  label: string
  count: number | null
  hasDot: boolean
  describeUnread: DescribeUnread
}

const HIGHEST_WRITTEN_COUNT = 99

export function pickUnreadMark(
  count: number | null,
  hasDot: boolean,
): UnreadMark {
  if (count != null && count > 0) {
    return 'count'
  }

  if (hasDot) {
    return 'dot'
  }

  return 'plain'
}

export function writeUnreadCount(count: number): string {
  if (count > HIGHEST_WRITTEN_COUNT) {
    return `${HIGHEST_WRITTEN_COUNT}+`
  }

  return String(count)
}

export function describeUnreadInEnglish(count: number | null): string {
  if (count == null) {
    return 'new'
  }

  return `${count} unread`
}

// What a screen reader says for the control that carries the mark. Without a
// mark it is undefined, and the control keeps its own words.
export function readUnreadLabel({
  label,
  count,
  hasDot,
  describeUnread,
}: UnreadWords): string | undefined {
  const mark = pickUnreadMark(count, hasDot)

  if (mark == 'plain') {
    return undefined
  }

  if (mark == 'dot') {
    return `${label}, ${describeUnread(null)}`
  }

  return `${label}, ${describeUnread(count)}`
}
