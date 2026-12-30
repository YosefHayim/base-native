export type DownloadState =
  | 'waiting'
  | 'downloading'
  | 'paused'
  | 'failed'
  | 'done'
  // It was done, and its file is no longer on the phone.
  | 'missing'

export interface Download {
  id: string
  title: string
  // Such as pdf or mp3. It picks the icon.
  kind?: string | undefined
  state: DownloadState
  receivedBytes: number
  // Null while the server doesn't say it.
  totalBytes: number | null
  // Why it stands still. Without it, the person paused it.
  pausedBy?: 'person' | 'no-connection' | 'no-wifi' | 'phone' | undefined
  // Why it failed. Without it, nobody knows.
  failedBy?: 'connection' | 'no-space' | 'gone-online' | undefined
}

export type DownloadAction = 'pause' | 'continue' | 'retry'

// What the round button of a download does now. Null is no button: there is
// nothing to do, or pressing it would not help.
export function readDownloadAction(download: Download): DownloadAction | null {
  switch (download.state) {
    case 'waiting':
    case 'downloading':
      return 'pause'

    case 'paused':
      // It goes on by itself once there is a connection.
      if (download.pausedBy == 'no-connection') {
        return null
      }

      return 'continue'

    case 'failed':
      if (download.failedBy == 'gone-online') {
        return null
      }

      return 'retry'

    case 'missing':
      return 'retry'

    case 'done':
      return null
  }
}

// Null when the size is unknown or no number, as from a header that is missing,
// and when more arrived than the server said.
export function readTotalBytes({ receivedBytes, totalBytes }: Download) {
  if (totalBytes == null || Number.isFinite(totalBytes) == false) {
    return null
  }

  if (totalBytes <= 0 || receivedBytes > totalBytes) {
    return null
  }

  return totalBytes
}

const LAST_PERCENT_BEFORE_DONE = 99

// Never 100 before the app says that it is done, because the file may still
// have to be checked and moved.
export function readDownloadPercent(download: Download) {
  if (download.state == 'done') {
    return 100
  }

  const totalBytes = readTotalBytes(download)

  if (totalBytes == null) {
    return null
  }

  const percent = Math.floor((readReceivedBytes(download) / totalBytes) * 100)

  return Math.min(percent, LAST_PERCENT_BEFORE_DONE)
}

// A size that makes no sense counts as nothing.
export function readReceivedBytes({ receivedBytes }: Download) {
  if (Number.isFinite(receivedBytes) == false) {
    return 0
  }

  return Math.max(receivedBytes, 0)
}

export type DownloadsStatus =
  'empty' | 'downloading' | 'waiting' | 'paused' | 'problem' | 'done'

export interface DownloadsOverview {
  status: DownloadsStatus
  // How many the status is about.
  count: number
  problemCount: number
}

export function readDownloadsOverview(
  downloads: readonly Download[],
): DownloadsOverview {
  function countState(state: DownloadState) {
    return downloads.filter(function isInState(download) {
      return download.state == state
    }).length
  }

  const problemCount = countState('failed') + countState('missing')
  const downloadingCount = countState('downloading')
  const waitingCount = countState('waiting')
  const pausedCount = countState('paused')

  if (downloads.length == 0) {
    return { status: 'empty', count: 0, problemCount }
  }

  if (downloadingCount > 0) {
    return { status: 'downloading', count: downloadingCount, problemCount }
  }

  if (waitingCount > 0) {
    return { status: 'waiting', count: waitingCount, problemCount }
  }

  if (pausedCount > 0) {
    return { status: 'paused', count: pausedCount, problemCount }
  }

  if (problemCount > 0) {
    return { status: 'problem', count: problemCount, problemCount }
  }

  return { status: 'done', count: downloads.length, problemCount }
}

export interface DownloadSpace {
  // On the phone already, with the parts of unfinished files.
  usedBytes: number
  // Still to come for the files that go on.
  comingBytes: number
  // Whether a file that goes on doesn't say its size.
  isMoreComing: boolean
  // How much is missing for all of them. 0 when they fit, or when nobody knows.
  shortBytes: number
}

export function readDownloadSpace(
  downloads: readonly Download[],
  freeBytes: number | undefined,
): DownloadSpace {
  let usedBytes = 0
  let comingBytes = 0
  let isMoreComing = false

  for (const download of downloads) {
    if (download.state != 'missing') {
      usedBytes += readReceivedBytes(download)
    }

    if (goesOn(download)) {
      const totalBytes = readTotalBytes(download)

      if (totalBytes == null) {
        isMoreComing = true
      } else {
        comingBytes += totalBytes - readReceivedBytes(download)
      }
    }
  }

  let shortBytes = 0

  if (freeBytes != null) {
    shortBytes = Math.max(comingBytes - Math.max(freeBytes, 0), 0)
  }

  return { usedBytes, comingBytes, isMoreComing, shortBytes }
}

export function goesOn({ state }: Download) {
  return state == 'waiting' || state == 'downloading' || state == 'paused'
}

export interface SpaceBlock {
  id: string
  // Shares of the whole bar, from 0 to 1.
  width: number
  filled: number
}

const MOST_BLOCKS = 16

// One block for each file, as wide as the file is large. Many files are one
// block together, because nobody can tell twenty slivers apart. A file on its
// way whose size nobody knows has none: any width would be made up.
export function listSpaceBlocks(downloads: readonly Download[]): SpaceBlock[] {
  const sizes = downloads
    .filter(function takesSpace(download) {
      if (goesOn(download)) {
        return readTotalBytes(download) != null
      }

      return download.state == 'done'
    })
    .map(function readSize(download) {
      const received = readReceivedBytes(download)

      return {
        id: download.id,
        received,
        total: readTotalBytes(download) ?? received,
      }
    })
    .filter(function hasSize(size) {
      return size.total > 0
    })

  const allTotal = sizes.reduce(function addTotal(sum, size) {
    return sum + size.total
  }, 0)

  if (sizes.length > MOST_BLOCKS) {
    const allReceived = sizes.reduce(function addReceived(sum, size) {
      return sum + size.received
    }, 0)

    return [{ id: 'all', width: 1, filled: allReceived / allTotal }]
  }

  return sizes.map(function toBlock(size) {
    return {
      id: size.id,
      width: size.total / allTotal,
      filled: size.received / size.total,
    }
  })
}

const BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const
const STEP_BETWEEN_UNITS = 1000

// In steps of 1000, as the settings of iPhone and Android count storage, so the
// numbers agree with what people see there.
export function writeBytes(byteCount: number, locale: string | undefined) {
  let amount = Math.max(byteCount, 0)
  let unit: (typeof BYTE_UNITS)[number] = 'B'

  for (const nextUnit of BYTE_UNITS.slice(1)) {
    // 999.7 KB would be written as 1,000 KB.
    if (Math.round(amount) < STEP_BETWEEN_UNITS) {
      break
    }

    amount /= STEP_BETWEEN_UNITS
    unit = nextUnit
  }

  let decimals = 0

  if (amount < 10 && unit != 'B' && unit != 'KB') {
    decimals = 1
  }

  const number = amount.toLocaleString(locale, {
    maximumFractionDigits: decimals,
  })

  return `${number} ${unit}`
}
