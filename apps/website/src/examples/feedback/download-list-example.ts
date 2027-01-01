import type { Download } from 'touchmade/download-list'

import copy from '@/copy/download-list.json'

const MEGABYTE = 1_000_000

export const map: Download = {
  id: 'map',
  title: 'Walking map',
  kind: 'pdf',
  state: 'done',
  receivedBytes: 48 * MEGABYTE,
  totalBytes: 48 * MEGABYTE,
}

export const guide: Download = {
  id: 'guide',
  title: 'Audio guide',
  kind: 'mp3',
  state: 'downloading',
  receivedBytes: 62 * MEGABYTE,
  totalBytes: 140 * MEGABYTE,
}

export const film: Download = {
  id: 'film',
  title: 'Film of the coast',
  kind: 'mp4',
  state: 'waiting',
  receivedBytes: 0,
  totalBytes: 410 * MEGABYTE,
}

export const photos: Download = {
  id: 'photos',
  title: 'Photos of the levadas',
  kind: 'zip',
  state: 'downloading',
  receivedBytes: 31 * MEGABYTE,
  totalBytes: null,
}

export const pausedDownloads: Download[] = [
  { ...guide, state: 'paused' },
  { ...film, state: 'paused', pausedBy: 'no-wifi' },
  { ...photos, state: 'paused', pausedBy: 'no-connection' },
]

export const failedDownloads: Download[] = [
  { ...guide, state: 'failed', failedBy: 'connection' },
  { ...film, state: 'failed', failedBy: 'no-space' },
  { ...photos, state: 'failed', failedBy: 'gone-online' },
]

export const missingDownloads: Download[] = [
  map,
  { ...guide, state: 'missing' },
]

export const doneDownloads: Download[] = [
  map,
  { ...guide, state: 'done', receivedBytes: 140 * MEGABYTE },
]

export const chapters: Download[] = Array.from(
  { length: 60 },
  function writeChapter(_chapter, position) {
    return {
      id: `chapter-${position + 1}`,
      title: `${copy.chapter} ${position + 1}. ${copy.longTitle}`,
      kind: 'mp3',
      state: 'waiting',
      receivedBytes: 0,
      totalBytes: 24 * MEGABYTE,
    }
  },
)
