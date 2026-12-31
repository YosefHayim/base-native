import { readValidDays } from '../valid-days'

export interface GiftCardMoney {
  // The cents it was bought for.
  amount: number
  // The cents that are left. Without it nothing was spent.
  balance?: number | undefined
  // The last day it works.
  validUntil?: Date | undefined
}

export interface GiftCardState {
  status: 'full' | 'partlyUsed' | 'empty' | 'ended'
  left: number
  // From 0 to 1, for the line under the amount.
  shareLeft: number
}

export function readGiftCard(
  { amount, balance = amount, validUntil }: GiftCardMoney,
  today: Date | null,
): GiftCardState {
  // A purchase that is still being settled can put the balance below zero.
  const left = Math.max(balance, 0)
  const shareLeft = readShare(left, amount)

  if (left == 0) {
    return { status: 'empty', left, shareLeft }
  }

  if (readValidDays({ validUntil }, today) == 'ended') {
    return { status: 'ended', left, shareLeft }
  }

  if (left < amount) {
    return { status: 'partlyUsed', left, shareLeft }
  }

  return { status: 'full', left, shareLeft }
}

// A code that buys nothing any more is not offered.
export function canPay({ status }: GiftCardState): boolean {
  return status == 'full' || status == 'partlyUsed'
}

const GROUP_LENGTH = 4

// GH7K2MWQ is read as GH7K 2MWQ. A code that the shop already split stays as it is.
export function writeCodeInGroups(code: string): string {
  const trimmedCode = code.trim()

  if (trimmedCode.includes('-') || trimmedCode.includes(' ')) {
    return trimmedCode
  }

  const signs = Array.from(trimmedCode)
  const spacedSigns = signs.map(function addSpace(sign, place) {
    const startsGroup = place > 0 && place % GROUP_LENGTH == 0

    if (startsGroup) {
      return ` ${sign}`
    }

    return sign
  })

  return spacedSigns.join('')
}

function readShare(left: number, amount: number): number {
  if (amount <= 0) {
    return 0
  }

  return Math.min(left / amount, 1)
}
