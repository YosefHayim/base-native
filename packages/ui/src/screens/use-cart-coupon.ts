import { useEffect, useEffectEvent, useState } from 'react'

import type { Coupon, CouponAnswer } from '../shop/coupon-field-rules'
import type { OrderLine } from '../shop/order-summary-sums'

export type CheckCoupon = (
  code: string,
  lines: readonly OrderLine[],
) => CouponAnswer | Promise<CouponAnswer>

interface CartCouponSettings {
  defaultCoupon: Coupon | null
  lines: readonly OrderLine[]
  // False without a connection, or while the cart loads.
  canAsk: boolean
  onCheckCoupon: CheckCoupon | undefined
  onCouponChange: ((coupon: Coupon | null) => void) | undefined
  refusedMessage: string
}

// Somebody who presses plus four times asks once.
const PAUSE_MILLISECONDS = 250

// What a coupon saves depends on what is in the cart. So the app is asked when
// a kept coupon comes back, and again after every change. Until it answers,
// the total is not certain.
export function useCartCoupon({
  defaultCoupon,
  lines,
  canAsk,
  onCheckCoupon,
  onCouponChange,
  refusedMessage,
}: CartCouponSettings) {
  const linesKey = writeLinesKey(lines)
  const [coupon, setCoupon] = useState(defaultCoupon)
  // The cart that the savings were counted for. Nothing yet for a kept coupon.
  const [countedKey, setCountedKey] = useState<string | null>(null)
  const [failedKey, setFailedKey] = useState<string | null>(null)
  const [lostMessage, setLostMessage] = useState<string | null>(null)

  const needsCounting =
    coupon != null &&
    onCheckCoupon != null &&
    lines.length > 0 &&
    countedKey != linesKey
  const isCounting = needsCounting && canAsk && failedKey != linesKey
  // Nobody could say what it saves, so it takes nothing off.
  const isUnchecked = needsCounting && isCounting == false

  // The next connection gets a new try.
  if (canAsk == false && failedKey != null) {
    setFailedKey(null)
  }

  function changeCoupon(nextCoupon: Coupon | null) {
    setCoupon(nextCoupon)
    onCouponChange?.(nextCoupon)
  }

  const countAgain = useEffectEvent(async function countAgain() {
    if (coupon == null || onCheckCoupon == null) {
      return null
    }

    try {
      return await onCheckCoupon(coupon.code, lines)
    } catch {
      return null
    }
  })

  const finishCounting = useEffectEvent(function finishCounting(
    answer: CouponAnswer | null,
    askedKey: string,
  ) {
    if (coupon == null) {
      return
    }

    // A broken connection or server says nothing about the coupon.
    if (answer == null || isClearAnswer(answer) == false) {
      setFailedKey(askedKey)
      return
    }

    setCountedKey(askedKey)

    if (answer.status == 'applied') {
      const { savings, description } = answer
      const isTheSame =
        savings == coupon.savings && description == coupon.description

      if (isTheSame == false) {
        changeCoupon(writeCoupon({ code: coupon.code, savings, description }))
      }

      return
    }

    changeCoupon(null)
    setLostMessage(answer.message ?? refusedMessage)
  })

  useEffect(
    function countAfterEveryChange() {
      if (isCounting == false) {
        return
      }

      let isLatest = true

      const timer = setTimeout(async function askApp() {
        const answer = await countAgain()

        if (isLatest) {
          finishCounting(answer, linesKey)
        }
      }, PAUSE_MILLISECONDS)

      return function forgetOldQuestion() {
        isLatest = false
        clearTimeout(timer)
      }
    },
    [isCounting, linesKey],
  )

  async function checkCode(code: string): Promise<CouponAnswer> {
    setLostMessage(null)

    if (onCheckCoupon == null) {
      return { status: 'wrong' }
    }

    const answer = await onCheckCoupon(code, lines)

    // The coupon field says that it couldn't be checked.
    if (isClearAnswer(answer) == false) {
      throw new Error('onCheckCoupon gave no clear answer.')
    }

    // The cart may be another one by now. Then it is counted once more.
    setCountedKey(linesKey)

    return answer
  }

  function checkAgain() {
    setFailedKey(null)
  }

  return {
    coupon,
    changeCoupon,
    isCounting,
    isUnchecked,
    lostMessage,
    checkCode,
    checkAgain,
  }
}

const REFUSALS = ['wrong', 'expired', 'refused']

// A server that broke may answer with something else, such as { error }.
function isClearAnswer(answer: CouponAnswer): boolean {
  if (answer.status == 'applied') {
    return Number.isInteger(answer.savings)
  }

  return REFUSALS.includes(answer.status)
}

interface AppliedCoupon {
  code: string
  savings: number
  description: string | undefined
}

function writeCoupon({ code, savings, description }: AppliedCoupon): Coupon {
  if (description == null) {
    return { code, savings }
  }

  return { code, savings, description }
}

function writeLinesKey(lines: readonly OrderLine[]) {
  const countedParts = lines.map(function readCountedParts(line) {
    return [line.id, line.quantity, line.price]
  })

  return JSON.stringify(countedParts)
}
