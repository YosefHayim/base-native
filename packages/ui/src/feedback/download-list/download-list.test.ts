import { describe, expect, it } from 'vitest'

import {
  type Download,
  listSpaceBlocks,
  readDownloadAction,
  readDownloadPercent,
  readDownloadSpace,
  readDownloadsOverview,
  writeBytes,
} from './download-list-rules'
import {
  englishDownloadListWords,
  keepSizeTogether,
  writeAmount,
  writeReason,
} from './download-list-words'

const MEGABYTE = 1_000_000
const words = {
  ...englishDownloadListWords,
  tryAgain: 'Try again',
  formatBytes: writeBytes,
}

const film: Download = {
  id: 'film',
  title: 'Film',
  state: 'downloading',
  receivedBytes: 40 * MEGABYTE,
  totalBytes: 100 * MEGABYTE,
}

function inEnglish(download: Download) {
  return writeAmount(download, words, 'en-US')
}

describe('what a download offers', function describeActions() {
  it('stops what runs or waits, and goes on with what is paused', function checkPause() {
    expect(readDownloadAction(film)).toBe('pause')
    expect(readDownloadAction({ ...film, state: 'waiting' })).toBe('pause')
    expect(readDownloadAction({ ...film, state: 'paused' })).toBe('continue')
  })

  it('offers no button that would not help', function checkUseless() {
    const offline: Download = {
      ...film,
      state: 'paused',
      pausedBy: 'no-connection',
    }
    const gone: Download = {
      ...film,
      state: 'failed',
      failedBy: 'gone-online',
    }

    expect(readDownloadAction(offline)).toBeNull()
    expect(readDownloadAction(gone)).toBeNull()
    expect(readDownloadAction({ ...film, state: 'done' })).toBeNull()
  })

  it('lets somebody go on without Wi-Fi', function checkWifi() {
    const download: Download = { ...film, state: 'paused', pausedBy: 'no-wifi' }

    expect(readDownloadAction(download)).toBe('continue')
    expect(writeReason(download, words)).toBe('Waits for Wi-Fi')
  })

  it('says why a download failed', function checkReasons() {
    const failed: Download = { ...film, state: 'failed' }

    expect(writeReason({ ...failed, failedBy: 'connection' }, words)).toBe(
      'The connection was lost',
    )
    expect(writeReason({ ...failed, failedBy: 'no-space' }, words)).toBe(
      'Not enough space on this phone',
    )
    expect(writeReason({ ...failed, failedBy: 'gone-online' }, words)).toBe(
      'No longer available',
    )
    expect(writeReason(failed, words)).toBe('Not downloaded')
  })

  it('brings back a file that is gone from the phone', function checkMissing() {
    const missing: Download = { ...film, state: 'missing' }

    expect(readDownloadAction(missing)).toBe('retry')
    expect(readDownloadSpace([missing], undefined).usedBytes).toBe(0)
    expect(inEnglish(missing)).toBe('')
  })
})

describe('how far a download is', function describeProgress() {
  it('says 100 only when the app says that it is done', function checkFull() {
    const arrived = { ...film, receivedBytes: 100 * MEGABYTE }

    expect(readDownloadPercent(film)).toBe(40)
    expect(readDownloadPercent(arrived)).toBe(99)
    expect(readDownloadPercent({ ...arrived, state: 'done' })).toBe(100)
  })

  it('claims nothing when the size is unknown or wrong', function checkUnknown() {
    const unknown = { ...film, totalBytes: null }
    const tooMuch = { ...film, receivedBytes: 120 * MEGABYTE }

    expect(readDownloadPercent(unknown)).toBeNull()
    expect(inEnglish(unknown)).toBe('40 MB so far')
    expect(readDownloadPercent(tooMuch)).toBeNull()
    expect(inEnglish(tooMuch)).toBe('120 MB so far')
  })

  it('counts a total that is no number as unknown', function checkNoTotal() {
    const headerMissing = { ...film, id: 'headless', totalBytes: Number.NaN }
    const space = readDownloadSpace([film, headerMissing], 40 * MEGABYTE)

    expect(inEnglish(headerMissing)).toBe('40 MB so far')
    expect(space.comingBytes).toBe(60 * MEGABYTE)
    expect(space.shortBytes).toBe(20 * MEGABYTE)
    expect(space.isMoreComing).toBe(true)
  })

  it('survives a size that is no number', function checkBroken() {
    const broken = { ...film, receivedBytes: Number.NaN }

    expect(readDownloadPercent(broken)).toBe(0)
    expect(inEnglish(broken)).toBe('100 MB')
    expect(readDownloadSpace([broken], undefined).usedBytes).toBe(0)
  })
})

describe('the whole list', function describeList() {
  it('names what still runs before what went wrong', function checkOrder() {
    const failed: Download = { ...film, id: 'failed', state: 'failed' }

    expect(readDownloadsOverview([film, failed])).toEqual({
      status: 'downloading',
      count: 1,
      problemCount: 1,
    })
    expect(readDownloadsOverview([failed]).status).toBe('problem')
    expect(readDownloadsOverview([]).status).toBe('empty')
  })

  it('is done only when every file is on the phone', function checkDone() {
    const done: Download = { ...film, state: 'done' }
    const missing: Download = { ...film, id: 'missing', state: 'missing' }

    expect(readDownloadsOverview([done]).status).toBe('done')
    expect(readDownloadsOverview([done, missing]).status).toBe('problem')
  })
})

describe('the space on the phone', function describeSpace() {
  it('counts the parts of unfinished files as used', function checkUsed() {
    const space = readDownloadSpace([film], undefined)

    expect(space.usedBytes).toBe(40 * MEGABYTE)
    expect(space.comingBytes).toBe(60 * MEGABYTE)
    expect(space.shortBytes).toBe(0)
  })

  it('says how much is missing before the phone is full', function checkShort() {
    const second = { ...film, id: 'second' }

    expect(readDownloadSpace([film, second], 100 * MEGABYTE).shortBytes).toBe(
      20 * MEGABYTE,
    )
    expect(readDownloadSpace([film], 60 * MEGABYTE).shortBytes).toBe(0)
  })

  it('expects nothing more of a file that failed', function checkFailed() {
    const failed: Download = { ...film, state: 'failed' }

    expect(readDownloadSpace([failed], 0).shortBytes).toBe(0)
  })

  it('admits that a file of unknown size may need more', function checkUnknown() {
    const unknown = { ...film, id: 'unknown', totalBytes: null }

    expect(readDownloadSpace([film, unknown], undefined).isMoreComing).toBe(
      true,
    )
  })

  it('draws files as wide as they are large, together the whole bar', function checkBlocks() {
    const small: Download = {
      id: 'small',
      title: 'Small',
      state: 'done',
      receivedBytes: 25 * MEGABYTE,
      totalBytes: 25 * MEGABYTE,
    }

    expect(listSpaceBlocks([film, small])).toEqual([
      { id: 'film', width: 0.8, filled: 0.4 },
      { id: 'small', width: 0.2, filled: 1 },
    ])
  })

  it('draws no block for a size that nobody knows', function checkNoBlock() {
    const unknown = { ...film, id: 'unknown', totalBytes: null }

    expect(listSpaceBlocks([film, unknown])).toEqual([
      { id: 'film', width: 1, filled: 0.4 },
    ])
  })

  it('draws many files as one block', function checkMany() {
    const many = Array.from({ length: 200 }, function addFilm(_film, position) {
      return { ...film, id: String(position) }
    })

    expect(listSpaceBlocks(many)).toEqual([
      { id: 'all', width: 1, filled: 0.4 },
    ])
  })
})

describe('the size of a file', function describeSizes() {
  it('is written as the settings of a phone write it', function checkUnits() {
    expect(writeBytes(0, 'en-US')).toBe('0 B')
    expect(writeBytes(999, 'en-US')).toBe('999 B')
    expect(writeBytes(48_200, 'en-US')).toBe('48 KB')
    expect(writeBytes(3_460_000, 'en-US')).toBe('3.5 MB')
    expect(writeBytes(2_400_000_000, 'en-US')).toBe('2.4 GB')
    expect(writeBytes(5_000_000_000_000_000, 'en-US')).toBe('5,000 TB')
  })

  it('never writes 1,000 of a unit', function checkRounding() {
    expect(writeBytes(999_700, 'en-US')).toBe('1 MB')
    expect(writeBytes(999_999_999, 'en-US')).toBe('1 GB')
  })

  it('stays in one piece between Hebrew words', function checkHebrew() {
    expect(keepSizeTogether('48 MB', true)).toBe('\u206848 MB\u2069')
    expect(keepSizeTogether('48 MB', false)).toBe('48 MB')
  })

  it('follows the numbers of the language', function checkLanguage() {
    expect(writeBytes(2_400_000_000, 'de-DE')).toBe('2,4 GB')
  })
})
