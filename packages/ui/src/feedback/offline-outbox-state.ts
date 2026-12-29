export type OutboxState = 'waiting' | 'sending' | 'sent' | 'failed'

export interface OutboxItem {
  id: string
  title: string
  description?: string
  state: OutboxState
}

export type OutboxStatus = 'empty' | 'offline' | 'sending' | 'failed' | 'sent'

export interface OutboxOverview {
  status: OutboxStatus
  totalCount: number
  pendingCount: number
  failedCount: number
}

// Nothing can be on its way without a connection, whatever the app last said.
export function readShownState(item: OutboxItem, online: boolean): OutboxState {
  if (online == false && item.state == 'sending') {
    return 'waiting'
  }

  return item.state
}

export function readOverview(
  items: OutboxItem[],
  online: boolean,
): OutboxOverview {
  const failedItems = items.filter(function hasFailed(item) {
    return item.state == 'failed'
  })

  const pendingItems = items.filter(function isStillToSend(item) {
    return item.state == 'waiting' || item.state == 'sending'
  })

  const counts = {
    totalCount: items.length,
    pendingCount: pendingItems.length,
    failedCount: failedItems.length,
  }

  if (items.length == 0) {
    return { status: 'empty', ...counts }
  }

  if (pendingItems.length == 0 && failedItems.length == 0) {
    return { status: 'sent', ...counts }
  }

  if (online == false) {
    return { status: 'offline', ...counts }
  }

  if (pendingItems.length > 0) {
    return { status: 'sending', ...counts }
  }

  return { status: 'failed', ...counts }
}

interface BeadPlace {
  state: OutboxState
  position: number
  count: number
  lineWidth: number
}

export const BEAD_SIZE = 16
const WIDEST_BEAD_STEP = 20
const GAP_ROOM = 16

// Waiting beads queue before the gap, first one in front. Sent beads fill the
// far end in the same order, so no bead ever has to pass another.
export function placeBead({ state, position, count, lineWidth }: BeadPlace) {
  const sideWidth = lineWidth / 2 - GAP_ROOM
  const fittingStep = (sideWidth - BEAD_SIZE) / Math.max(count - 1, 1)
  const step = Math.min(WIDEST_BEAD_STEP, fittingStep)

  if (state == 'sending') {
    return (lineWidth - BEAD_SIZE) / 2
  }

  if (state == 'sent') {
    return lineWidth - BEAD_SIZE - position * step
  }

  return (count - 1 - position) * step
}
