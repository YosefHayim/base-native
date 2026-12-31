import type { ReactNode } from 'react'

export interface BrowserEntry {
  id: string
  name: string
  // folder, or the ending of a file such as pdf.
  kind: string
  // The folder it lies in. Without one it lies at the top.
  folderId?: string | null
  byteCount?: number
  // Any number that grows with time. Only the order uses it.
  changedAt?: number
  changedLabel?: string
  // A small picture of a file, such as the photo itself. It fills its place.
  picture?: ReactNode
  status?: 'uploading' | 'failed'
  // From 0 to 100, while it uploads.
  progress?: number
}

export type FileOrder =
  'name' | 'name-reversed' | 'newest' | 'oldest' | 'largest' | 'smallest'

export type EntriesByFolder = ReadonlyMap<
  string | null,
  readonly BrowserEntry[]
>

const FOLDER = 'folder'

export function isFolder(entry: BrowserEntry): boolean {
  return entry.kind == FOLDER
}

export function groupByFolder(
  entries: readonly BrowserEntry[],
): EntriesByFolder {
  const groups = new Map<string | null, BrowserEntry[]>()

  for (const entry of entries) {
    const folderId = entry.folderId ?? null
    const group = groups.get(folderId)

    if (group == null) {
      groups.set(folderId, [entry])
      continue
    }

    group.push(entry)
  }

  return groups
}

// From the top down to the open folder. A folder that lies in itself, or in one
// that is gone, ends the way instead of going round forever.
export function readPath(
  entries: readonly BrowserEntry[],
  folderId: string | null,
): readonly BrowserEntry[] {
  const path: BrowserEntry[] = []
  let nextId = folderId

  while (nextId != null) {
    const searchedId = nextId
    const folder = entries.find(function hasId(entry) {
      return entry.id == searchedId
    })

    if (folder == null || path.includes(folder)) {
      return path
    }

    path.unshift(folder)
    nextId = folder.folderId ?? null
  }

  return path
}

// What a folder holds in all, with everything in the folders inside it.
export function readByteCount(
  entry: BrowserEntry,
  entriesByFolder: EntriesByFolder,
): number {
  const waitingFolders = [entry]
  const countedIds = new Set<string>()
  let byteCount = 0

  for (const folder of waitingFolders) {
    if (countedIds.has(folder.id)) {
      continue
    }

    countedIds.add(folder.id)
    byteCount += folder.byteCount ?? 0

    if (isFolder(folder)) {
      waitingFolders.push(...(entriesByFolder.get(folder.id) ?? []))
    }
  }

  return byteCount
}

// What is still on its way stands first, then the folders, then the files.
function readRank(entry: BrowserEntry): number {
  if (entry.status != null) {
    return 0
  }

  if (isFolder(entry)) {
    return 1
  }

  return 2
}

function compareNames(entry: BrowserEntry, other: BrowserEntry): number {
  // Photo 2 comes before Photo 10.
  return entry.name.localeCompare(other.name, undefined, { numeric: true })
}

export function orderEntries(
  entries: readonly BrowserEntry[],
  order: FileOrder,
  entriesByFolder: EntriesByFolder,
): readonly BrowserEntry[] {
  function readTime(entry: BrowserEntry) {
    return entry.changedAt ?? 0
  }

  function readSize(entry: BrowserEntry) {
    return readByteCount(entry, entriesByFolder)
  }

  function compareChosen(entry: BrowserEntry, other: BrowserEntry): number {
    switch (order) {
      case 'name':
        return 0

      case 'name-reversed':
        return compareNames(other, entry)

      case 'newest':
        return readTime(other) - readTime(entry)

      case 'oldest':
        return readTime(entry) - readTime(other)

      case 'largest':
        return readSize(other) - readSize(entry)

      case 'smallest':
        return readSize(entry) - readSize(other)
    }
  }

  return [...entries].sort(function compareEntries(entry, other) {
    return (
      readRank(entry) - readRank(other) ||
      compareChosen(entry, other) ||
      compareNames(entry, other)
    )
  })
}

// Everything between the last pressed one and this one, both included.
export function listRange(
  shownIds: readonly string[],
  fromId: string | null,
  toId: string,
): readonly string[] {
  const toPlace = shownIds.indexOf(toId)
  const fromPlace = shownIds.findIndex(function isStart(shownId) {
    return shownId == fromId
  })

  if (fromPlace < 0) {
    return [toId]
  }

  const start = Math.min(fromPlace, toPlace)
  const end = Math.max(fromPlace, toPlace)

  return shownIds.slice(start, end + 1)
}

// A file that is gone, or in another folder, is never part of an action.
export function keepShownIds(
  chosenIds: readonly string[],
  shownEntries: readonly BrowserEntry[],
): readonly string[] {
  return chosenIds.filter(function isShown(chosenId) {
    return shownEntries.some(function hasId(entry) {
      return entry.id == chosenId && entry.status == null
    })
  })
}

const PAPERS_IN_A_FOLDER = 3

// The files that look out of a folder: the ones with a picture tell most.
export function pickPeekingFiles(
  folder: BrowserEntry,
  entriesByFolder: EntriesByFolder,
): readonly BrowserEntry[] {
  const inside = entriesByFolder.get(folder.id) ?? []

  function isPictured(entry: BrowserEntry) {
    return entry.picture != null
  }

  function isPlain(entry: BrowserEntry) {
    return entry.picture == null
  }

  return [...inside.filter(isPictured), ...inside.filter(isPlain)].slice(
    0,
    PAPERS_IN_A_FOLDER,
  )
}
