import type { SharedWords } from '../design/language'
import type {
  Download,
  DownloadAction,
  DownloadsOverview,
} from './download-list-rules'
import { readReceivedBytes, readTotalBytes } from './download-list-rules'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    downloadList: DownloadListWords
  }
}

export interface DownloadListWords extends Pick<SharedWords, 'tryAgain'> {
  empty: string
  emptyNote: string
  downloadingCount: (count: number) => string
  waitingCount: (count: number) => string
  pausedCount: (count: number) => string
  problemCount: (count: number) => string
  allDone: (count: number) => string
  pauseAll: string
  continueAll: string
  showMore: string
  waiting: string
  paused: string
  noConnection: string
  noWifi: string
  pausedByPhone: string
  failed: string
  connectionLost: string
  noSpace: string
  goneOnline: string
  missing: string
  amountOf: (received: string, total: string) => string
  amountSoFar: (received: string) => string
  used: (amount: string) => string
  toCome: (amount: string) => string
  moreToCome: (amount: string) => string
  unknownToCome: string
  free: (amount: string) => string
  tooLittleSpace: (amount: string) => string
  pause: string
  continue: string
  open: string
  remove: string
}

// Every word the list brings itself, and how it writes the size of a file.
export interface DownloadListAllWords extends DownloadListWords {
  formatBytes: (byteCount: number, locale: string | undefined) => string
}

export const englishDownloadListWords = {
  empty: 'No downloads yet',
  emptyNote: 'What you download stays here, also without internet.',
  downloadingCount: function countDownloading(count: number) {
    return `${count} downloading`
  },
  waitingCount: function countWaiting(count: number) {
    return `${count} waiting`
  },
  pausedCount: function countPaused(count: number) {
    return `${count} paused`
  },
  problemCount: function countProblems(count: number) {
    return `${count} not on this phone`
  },
  allDone: function countDone(count: number) {
    if (count == 1) {
      return '1 on this phone'
    }

    return `All ${count} on this phone`
  },
  pauseAll: 'Pause all',
  continueAll: 'Continue all',
  showMore: 'Show more',
  waiting: 'Waiting',
  paused: 'Paused',
  noConnection: 'Waits for a connection',
  noWifi: 'Waits for Wi-Fi',
  pausedByPhone: 'Paused by the phone',
  failed: 'Not downloaded',
  connectionLost: 'The connection was lost',
  noSpace: 'Not enough space on this phone',
  goneOnline: 'No longer available',
  missing: 'The file is no longer on this phone',
  amountOf: function writeAmount(received: string, total: string) {
    return `${received} of ${total}`
  },
  amountSoFar: function writeAmountSoFar(received: string) {
    return `${received} so far`
  },
  used: function writeUsed(amount: string) {
    return `${amount} used`
  },
  toCome: function writeToCome(amount: string) {
    return `${amount} to come`
  },
  // When a file doesn't say its size.
  moreToCome: function writeMoreToCome(amount: string) {
    return `More than ${amount} to come`
  },
  // When none of them does.
  unknownToCome: 'More to come',
  free: function writeFree(amount: string) {
    return `${amount} free`
  },
  tooLittleSpace: function writeTooLittle(amount: string) {
    return `Make room for ${amount} more`
  },
  // Only heard, with a screen reader.
  pause: 'Pause',
  continue: 'Continue',
  open: 'Open',
  remove: 'Remove',
}

const START_OF_SIZE = '\u2068'
const END_OF_SIZE = '\u2069'

// Between Hebrew or Arabic words, "100 MB of 140 MB" would come apart and show
// a number beside the wrong unit. These two marks can't be seen, and keep each
// size in one piece.
export function keepSizeTogether(size: string, isRightToLeft: boolean) {
  if (isRightToLeft == false) {
    return size
  }

  return `${START_OF_SIZE}${size}${END_OF_SIZE}`
}

export function writeHeadline(
  { status, count }: DownloadsOverview,
  words: DownloadListWords,
) {
  switch (status) {
    case 'empty':
      return words.empty

    case 'downloading':
      return words.downloadingCount(count)

    case 'waiting':
      return words.waitingCount(count)

    case 'paused':
      return words.pausedCount(count)

    case 'problem':
      return words.problemCount(count)

    case 'done':
      return words.allDone(count)
  }
}

export function writeActionLabel(
  action: DownloadAction,
  words: DownloadListWords,
) {
  switch (action) {
    case 'pause':
      return words.pause

    case 'continue':
      return words.continue

    case 'retry':
      return words.tryAgain
  }
}

// Why a download stands still. Empty while it runs or is done.
export function writeReason(download: Download, words: DownloadListWords) {
  switch (download.state) {
    case 'waiting':
      return words.waiting

    case 'paused':
      return writePauseReason(download, words)

    case 'failed':
      return writeFailReason(download, words)

    case 'missing':
      return words.missing

    case 'downloading':
    case 'done':
      return ''
  }
}

function writePauseReason({ pausedBy }: Download, words: DownloadListWords) {
  switch (pausedBy) {
    case 'no-connection':
      return words.noConnection

    case 'no-wifi':
      return words.noWifi

    case 'phone':
      return words.pausedByPhone

    default:
      return words.paused
  }
}

function writeFailReason({ failedBy }: Download, words: DownloadListWords) {
  switch (failedBy) {
    case 'connection':
      return words.connectionLost

    case 'no-space':
      return words.noSpace

    case 'gone-online':
      return words.goneOnline

    default:
      return words.failed
  }
}

// How much of the file is here. Empty when that says nothing, such as for a
// download that hasn't begun and whose size nobody knows.
export function writeAmount(
  download: Download,
  words: DownloadListAllWords,
  locale: string | undefined,
) {
  const receivedBytes = readReceivedBytes(download)
  const receivedWords = words.formatBytes(receivedBytes, locale)
  const totalBytes = readTotalBytes(download)

  if (download.state == 'done') {
    return receivedWords
  }

  if (download.state == 'missing') {
    return ''
  }

  if (totalBytes != null) {
    const totalWords = words.formatBytes(totalBytes, locale)

    if (receivedBytes == 0) {
      return totalWords
    }

    return words.amountOf(receivedWords, totalWords)
  }

  if (receivedBytes > 0) {
    return words.amountSoFar(receivedWords)
  }

  return ''
}
