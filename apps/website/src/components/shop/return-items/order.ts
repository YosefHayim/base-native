import type {
  RefundChoice,
  ReturnableItem,
  ReturnReason,
  ReturnRequest,
} from 'touchmade/return-items'
import { potteryLines } from '@/components/shop/order-summary/products'
import copy from './words.json'

export const returnDay = new Date(2027, 2, 12)

function addPicture(item: ReturnableItem): ReturnableItem {
  const sameThing = potteryLines.find(function isSameThing({ id }) {
    return id == item.id
  })

  return { ...item, picture: sameThing?.media }
}

export const plainMug: ReturnableItem = {
  id: 'mug',
  title: copy.titles.mug,
  description: copy.mugLine,
  price: 2800,
  quantity: 4,
  returnUntil: new Date(2027, 3, 1),
}
export const mug = addPicture(plainMug)

export const plainBowl: ReturnableItem = {
  id: 'bowl',
  title: copy.titles.bowl,
  description: copy.bowlLine,
  price: 3400,
  returnUntil: returnDay,
}
export const bowl = addPicture(plainBowl)

export const plainVase: ReturnableItem = {
  id: 'vase',
  title: copy.titles.vase,
  description: copy.vaseLine,
  price: 4200,
  returnUntil: new Date(2027, 1, 28),
}
export const vase = addPicture(plainVase)

export const print: ReturnableItem = {
  id: 'print',
  title: copy.titles.print,
  price: 1800,
  blockedReason: copy.madeForYou,
}

export const glaze: ReturnableItem = {
  id: 'glaze',
  title: copy.titles.glaze,
  price: 600,
  returned: 1,
}

export const longItem: ReturnableItem = {
  id: 'long',
  title: copy.titles.long,
  description: copy.titles.long,
  price: 12500000,
  quantity: 120,
  returned: 20,
}

export const changedMind: ReturnReason = {
  id: 'changed',
  label: copy.reasons.changed,
}
export const damaged: ReturnReason = {
  id: 'damaged',
  label: copy.reasons.damaged,
  needsPhoto: true,
}
export const somethingElse: ReturnReason = {
  id: 'other',
  label: copy.reasons.other,
  needsNote: true,
}
export const reasons: readonly ReturnReason[] = [
  changedMind,
  { id: 'size', label: copy.reasons.size },
  damaged,
  somethingElse,
]

export const card: RefundChoice = {
  id: 'card',
  title: copy.refunds.card,
  description: copy.refunds.cardLine,
}
export const credit: RefundChoice = {
  id: 'credit',
  title: copy.refunds.credit,
  description: copy.refunds.creditLine,
  bonusPercent: 10,
}
export const pickUp: RefundChoice = {
  id: 'pickup',
  title: copy.refunds.pickup,
  description: copy.refunds.cardLine,
  fee: 495,
}

interface OneItemAnswers {
  itemId: string
  reasonId: string
  quantity?: number
  refundId?: string
}

export function answerForOne({
  itemId,
  reasonId,
  quantity = 1,
  refundId = card.id,
}: OneItemAnswers): ReturnRequest {
  return { lines: [{ itemId, quantity, reasonId, note: '' }], refundId }
}
