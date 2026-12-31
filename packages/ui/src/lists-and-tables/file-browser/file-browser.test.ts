import { describe, expect, it } from 'vitest'

import {
  type BrowserEntry,
  groupByFolder,
  keepShownIds,
  listRange,
  orderEntries,
  pickPeekingFiles,
  readByteCount,
  readPath,
} from './file-browser-rules'

const entries: readonly BrowserEntry[] = [
  { id: 'photo-10', name: 'Photo 10', kind: 'jpg', byteCount: 5, changedAt: 1 },
  { id: 'photo-2', name: 'Photo 2', kind: 'jpg', byteCount: 9, changedAt: 3 },
  { id: 'clients', name: 'Clients', kind: 'folder', changedAt: 2 },
  { id: 'archive', name: 'Archive', kind: 'folder' },
  { id: 'cafe', name: 'Café', kind: 'folder', folderId: 'clients' },
  { id: 'order', name: 'Order', kind: 'pdf', folderId: 'cafe', byteCount: 70 },
  { id: 'note', name: 'Note', kind: 'txt', folderId: 'clients', byteCount: 1 },
]

const entriesByFolder = groupByFolder(entries)
const topEntries = entriesByFolder.get(null) ?? []

function readIds(someEntries: readonly BrowserEntry[]) {
  return someEntries.map(function readId(entry) {
    return entry.id
  })
}

describe('file browser', function describeBrowser() {
  it('shows folders first, and Photo 2 before Photo 10', function checkNames() {
    const ordered = orderEntries(topEntries, 'name', entriesByFolder)

    expect(readIds(ordered)).toEqual([
      'archive',
      'clients',
      'photo-2',
      'photo-10',
    ])
  })

  it('keeps folders first in every other order too', function checkTimes() {
    const ordered = orderEntries(topEntries, 'newest', entriesByFolder)

    expect(readIds(ordered)).toEqual([
      'clients',
      'archive',
      'photo-2',
      'photo-10',
    ])
  })

  it('shows what is still on its way before everything', function checkUpload() {
    const upload: BrowserEntry = {
      id: 'upload',
      name: 'Zebra',
      kind: 'png',
      status: 'uploading',
    }

    const ordered = orderEntries(
      [...topEntries, upload],
      'name',
      entriesByFolder,
    )

    expect(readIds(ordered)[0]).toBe('upload')
  })

  it('a folder weighs as much as everything in it, however deep', function checkSize() {
    const clients = entries[2]

    if (clients == null) {
      throw new Error('the folder is missing')
    }

    expect(readByteCount(clients, entriesByFolder)).toBe(71)
  })

  it('finds the fullest folder first by size', function checkLargest() {
    const ordered = orderEntries(topEntries, 'largest', entriesByFolder)

    expect(readIds(ordered)).toEqual([
      'clients',
      'archive',
      'photo-2',
      'photo-10',
    ])
  })

  it('leads from the top to the open folder', function checkPath() {
    expect(readIds(readPath(entries, 'cafe'))).toEqual(['clients', 'cafe'])
    expect(readPath(entries, null)).toEqual([])
  })

  it('a folder that lies in itself ends the way', function checkRound() {
    const round: readonly BrowserEntry[] = [
      { id: 'one', name: 'One', kind: 'folder', folderId: 'two' },
      { id: 'two', name: 'Two', kind: 'folder', folderId: 'one' },
    ]
    const [one] = round

    if (one == null) {
      throw new Error('the folder is missing')
    }

    expect(readIds(readPath(round, 'one'))).toEqual(['two', 'one'])
    expect(readByteCount(one, groupByFolder(round))).toBe(0)
  })

  it('chooses everything between two files, in both directions', function checkRange() {
    const shownIds = ['one', 'two', 'three', 'four']

    expect(listRange(shownIds, 'two', 'four')).toEqual(['two', 'three', 'four'])
    expect(listRange(shownIds, 'three', 'one')).toEqual(['one', 'two', 'three'])
    expect(listRange(shownIds, null, 'two')).toEqual(['two'])
    expect(listRange(shownIds, 'gone', 'two')).toEqual(['two'])
  })

  it('never acts on a file that is gone, elsewhere or half uploaded', function checkChosen() {
    const shownEntries: readonly BrowserEntry[] = [
      { id: 'here', name: 'Here', kind: 'pdf' },
      { id: 'half', name: 'Half', kind: 'pdf', status: 'uploading' },
    ]

    expect(keepShownIds(['here', 'half', 'gone'], shownEntries)).toEqual([
      'here',
    ])
  })

  it('lets at most three papers look out of a folder, pictures first', function checkPeek() {
    const folder: BrowserEntry = { id: 'full', name: 'Full', kind: 'folder' }
    const inside = ['one', 'two', 'three', 'four'].map(function toFile(id) {
      return { id, name: id, kind: 'pdf', folderId: 'full' }
    })
    const pictured = {
      id: 'pictured',
      name: 'Pictured',
      kind: 'jpg',
      folderId: 'full',
      picture: 'a photo',
    }

    const peeking = pickPeekingFiles(
      folder,
      groupByFolder([...inside, pictured]),
    )

    expect(readIds(peeking)).toEqual(['pictured', 'one', 'two'])
  })
})
