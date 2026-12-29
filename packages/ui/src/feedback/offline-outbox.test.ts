import { describe, expect, it } from 'vitest'

import {
  BEAD_SIZE,
  type OutboxItem,
  placeBead,
  readOverview,
  readShownState,
} from './offline-outbox-state'

function change(state: OutboxItem['state']): OutboxItem {
  return { id: state, title: state, state }
}

describe('offline outbox', function describeOutbox() {
  it('shows nothing as sending without a connection', function checkState() {
    expect(readShownState(change('sending'), false)).toBe('waiting')
    expect(readShownState(change('sending'), true)).toBe('sending')
  })

  it('says all sent only when nothing waits or failed', function checkSent() {
    expect(readOverview([change('sent')], false).status).toBe('sent')

    const withFailure = [change('sent'), change('failed')]

    expect(readOverview(withFailure, true).status).toBe('failed')
  })

  it('lets the others go on while one has failed', function checkOthers() {
    const changes = [change('failed'), change('waiting')]

    expect(readOverview(changes, true)).toEqual({
      status: 'sending',
      totalCount: 2,
      pendingCount: 1,
      failedCount: 1,
    })
    expect(readOverview(changes, false).status).toBe('offline')
  })

  it('is empty without changes', function checkEmpty() {
    expect(readOverview([], true).status).toBe('empty')
  })

  it('keeps beads in order on both sides', function checkPlaces() {
    const line = { count: 3, lineWidth: 300 }
    const firstWaiting = placeBead({ ...line, state: 'waiting', position: 0 })
    const nextWaiting = placeBead({ ...line, state: 'waiting', position: 1 })
    const firstSent = placeBead({ ...line, state: 'sent', position: 0 })
    const nextSent = placeBead({ ...line, state: 'sent', position: 1 })

    expect(firstWaiting).toBeGreaterThan(nextWaiting)
    expect(firstSent).toBe(300 - BEAD_SIZE)
    expect(firstSent).toBeGreaterThan(nextSent)
  })

  it('keeps many waiting beads before the gap', function checkCrowd() {
    const place = placeBead({
      state: 'waiting',
      position: 0,
      count: 12,
      lineWidth: 280,
    })

    expect(place + BEAD_SIZE).toBeLessThan(140)
  })
})
