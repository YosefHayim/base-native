import type { Download } from 'touchmade/download-list'

import { film, guide, map, photos } from './download-list-example'

export interface PretendedDownloads {
  downloads: Download[]
  // The film loses its connection once, so there is something to try again.
  hasFilmFailed: boolean
}

const MOST_AT_ONCE = 2
const FILM_FAILS_AT_BYTES = 130_000_000
const PHOTOS_BYTES = 86_000_000

export function startPretendedDownloads(): PretendedDownloads {
  return { downloads: [map, guide, photos, film], hasFilmFailed: false }
}

// One step of a downloader that isn't there: the page has no files to give.
export function receiveBytes(
  { downloads, hasFilmFailed }: PretendedDownloads,
  arrivingBytes: number,
): PretendedDownloads {
  const runningCount = downloads.filter(isDownloading).length
  let freePlaces = MOST_AT_ONCE - runningCount
  let hasFailedNow = hasFilmFailed

  const nextDownloads = downloads.map(function receive(download): Download {
    if (download.state == 'waiting' && freePlaces > 0) {
      freePlaces -= 1

      return { ...download, state: 'downloading' }
    }

    if (isDownloading(download) == false) {
      return download
    }

    const lastByte = download.totalBytes ?? PHOTOS_BYTES
    const receivedBytes = Math.min(
      download.receivedBytes + arrivingBytes,
      lastByte,
    )

    if (
      download.id == film.id &&
      hasFilmFailed == false &&
      receivedBytes >= FILM_FAILS_AT_BYTES
    ) {
      hasFailedNow = true

      return { ...download, state: 'failed', failedBy: 'connection' }
    }

    if (receivedBytes == lastByte) {
      return { ...download, receivedBytes, state: 'done' }
    }

    return { ...download, receivedBytes }
  })

  return { downloads: nextDownloads, hasFilmFailed: hasFailedNow }
}

function isDownloading(download: Download) {
  return download.state == 'downloading'
}

export function changeDownload(
  { downloads, hasFilmFailed }: PretendedDownloads,
  downloadId: string,
  change: Partial<Download>,
): PretendedDownloads {
  const nextDownloads = downloads.map(function changeOne(download) {
    if (download.id != downloadId) {
      return download
    }

    return { ...download, ...change }
  })

  return { downloads: nextDownloads, hasFilmFailed }
}

export function removeDownload(
  { downloads, hasFilmFailed }: PretendedDownloads,
  downloadId: string,
): PretendedDownloads {
  const keptDownloads = downloads.filter(function isAnother(download) {
    return download.id != downloadId
  })

  return { downloads: keptDownloads, hasFilmFailed }
}

// What a phone does when the internet goes and comes back. Somebody's own pause
// stays a pause.
export function changeConnection(
  { downloads, hasFilmFailed }: PretendedDownloads,
  isOnline: boolean,
): PretendedDownloads {
  const nextDownloads = downloads.map(
    function followConnection(download): Download {
      const isGoingOn = isDownloading(download) || download.state == 'waiting'

      if (isOnline == false && isGoingOn) {
        return { ...download, state: 'paused', pausedBy: 'no-connection' }
      }

      if (isOnline && download.pausedBy == 'no-connection') {
        return { ...download, state: 'waiting', pausedBy: undefined }
      }

      return download
    },
  )

  return { downloads: nextDownloads, hasFilmFailed }
}
