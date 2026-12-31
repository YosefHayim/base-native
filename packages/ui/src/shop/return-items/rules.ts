import type { ReactNode } from 'react'
import { keepBetween } from '../../device/keep-between'
import type { UploadFile } from '../../media/file-upload/file-upload'
import { readValidDays } from '../valid-days'

export interface ReturnableItem {
  id: string
  title: string
  description?: string
  picture?: ReactNode
  // The cents that were really paid for one, after every discount.
  price: number
  // How many were bought. One without it.
  quantity?: number
  // How many of them went back before.
  returned?: number
  // The last day counts in full.
  returnUntil?: Date
  // Why it stays, such as "Made to measure".
  blockedReason?: string
}

export interface ReturnReason {
  id: string
  label: string
  // Such as for "Arrived damaged".
  needsPhoto?: boolean
  // Such as for "Something else".
  needsNote?: boolean
}

export interface RefundChoice {
  id: string
  // Such as "Visa ending in 4242" or "Store credit".
  title: string
  description?: string
  // What the shop adds, such as 10 for store credit.
  bonusPercent?: number
  // In cents. What the shop keeps, such as for the way back.
  fee?: number
}

export interface ReturnLine {
  itemId: string
  // Zero while somebody empties the field to type another number.
  quantity: number
  reasonId: string | null
  note: string
}

export interface ReturnRequest {
  lines: readonly ReturnLine[]
  refundId: string | null
}

export interface ReturnPhoto extends UploadFile {
  itemId: string
}

export type ItemAnswer =
  // How many can still go back.
  | { kind: 'returnable'; most: number }
  | { kind: 'returned' | 'ended' | 'blocked' }

export type LineProblem = 'quantity' | 'reason' | 'note' | 'photo' | 'uploading'

export interface RefundSums {
  items: number
  bonus: number
  fee: number
  total: number
}

export interface ReturnShop {
  items: readonly ReturnableItem[]
  reasons: readonly ReturnReason[]
  refunds: readonly RefundChoice[]
  today: Date | null
}

export function readItemAnswer(
  item: ReturnableItem,
  today: Date | null,
): ItemAnswer {
  const { quantity = 1, returned = 0, blockedReason, returnUntil } = item
  const most = quantity - returned

  if (most <= 0) {
    return { kind: 'returned' }
  }

  if (blockedReason != null) {
    return { kind: 'blocked' }
  }

  if (readValidDays({ validUntil: returnUntil }, today) == 'ended') {
    return { kind: 'ended' }
  }

  return { kind: 'returnable', most }
}

// Only what the shop still takes. A request can be older than its items: the
// last day can pass while the page is open, and a reason can go away.
export function fitRequest(
  { lines, refundId }: ReturnRequest,
  { items, reasons, refunds, today }: ReturnShop,
): ReturnRequest {
  const fittingLines: ReturnLine[] = []

  for (const item of items) {
    const answer = readItemAnswer(item, today)
    const line = lines.find(function isForItem({ itemId }) {
      return itemId == item.id
    })

    if (line != null && answer.kind == 'returnable') {
      // One piece has no field for its number, so an empty one can't stay empty.
      const fewest = Number(answer.most == 1)
      const wantedQuantity = Math.round(line.quantity)
      const quantity = keepBetween(wantedQuantity, fewest, answer.most)
      const reason = findById(reasons, line.reasonId)

      fittingLines.push({ ...line, quantity, reasonId: reason?.id ?? null })
    }
  }

  return {
    lines: fittingLines,
    refundId: readRefundId(refundId, refunds),
  }
}

// One way to get the money back is no question.
function readRefundId(
  refundId: string | null,
  refunds: readonly RefundChoice[],
): string | null {
  const [firstRefund] = refunds

  if (refunds.length == 1 && firstRefund != null) {
    return firstRefund.id
  }

  return findById(refunds, refundId)?.id ?? null
}

// What the shop gets. A note that nobody sees any more stays here.
export function writeSentRequest(
  request: ReturnRequest,
  reasons: readonly ReturnReason[],
): ReturnRequest {
  const lines = request.lines.map(function keepShownNote(line) {
    const reason = findById(reasons, line.reasonId)

    if (reason?.needsNote) {
      return { ...line, note: line.note.trim() }
    }

    return { ...line, note: '' }
  })

  return { ...request, lines }
}

interface LineToCheck {
  line: ReturnLine
  reasons: readonly ReturnReason[]
  // The photos of this item. Null when the app takes no photos.
  photos: readonly ReturnPhoto[] | null
}

// The first thing that is missing, in the order in which it is asked.
export function findLineProblem({
  line,
  reasons,
  photos,
}: LineToCheck): LineProblem | null {
  const reason = findById(reasons, line.reasonId)

  if (line.quantity == 0) {
    return 'quantity'
  }

  if (reason == null) {
    return 'reason'
  }

  if (reason.needsNote && line.note.trim() == '') {
    return 'note'
  }

  if (reason.needsPhoto != true || photos == null) {
    return null
  }

  if (photos.some(isUploading)) {
    return 'uploading'
  }

  if (photos.some(hasArrived) == false) {
    return 'photo'
  }

  return null
}

function isUploading({ status }: ReturnPhoto): boolean {
  return status == 'uploading'
}

function hasArrived({ status }: ReturnPhoto): boolean {
  return status == 'complete'
}

export function readRefundSums(
  lines: readonly ReturnLine[],
  items: readonly ReturnableItem[],
  refund: RefundChoice | null,
): RefundSums {
  let itemsTotal = 0

  for (const line of lines) {
    const price = findById(items, line.itemId)?.price ?? 0

    itemsTotal += Math.round(price * line.quantity)
  }

  const bonus = Math.round((itemsTotal * (refund?.bonusPercent ?? 0)) / 100)
  // A return never costs more than it gives.
  const fee = Math.min(Math.round(refund?.fee ?? 0), itemsTotal + bonus)

  return { items: itemsTotal, bonus, fee, total: itemsTotal + bonus - fee }
}

export function findById<Kind extends { id: string }>(
  kinds: readonly Kind[],
  id: string | null,
): Kind | null {
  const found = kinds.find(function hasId(kind) {
    return kind.id == id
  })

  return found ?? null
}
