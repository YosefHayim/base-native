import { describe, expect, it } from 'vitest'

import { pickTileWidth, readInitials } from './share-sheet-rules'

describe('share sheet', function describeShareSheet() {
  it('writes the first letters of the first two names', function initials() {
    expect(readInitials('noa  ben levi')).toBe('NB')
  })

  it('writes nothing for a person without a name', function nameless() {
    expect(readInitials(undefined)).toBe('')
  })

  it('keeps the usual width when every tile fits', function fitting() {
    expect(pickTileWidth({ rowWidth: 400, tileCount: 5 })).toBe(76)
  })

  it('shows half a tile at the end of a longer row', function goingOn() {
    const tileWidth = pickTileWidth({ rowWidth: 342, tileCount: 8 })

    expect(342 / tileWidth).toBe(4.5)
  })
})
