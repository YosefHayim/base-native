import { useEffect, useEffectEvent, useState } from 'react'

import type { Coupon, CouponAnswer } from './coupon-field-rules'
import type { OrderLine } from './order-summary-sums'

export type CheckCoupon = (
  code: string,
  lines: readonly OrderLine[],
) => CouponAnswer | Promise<CouponAnswer>

interface CartCouponSettings {
  defaultCoupon: Coupon | null
  lines: readonly OrderLine[]
  onCheckCoupon: CheckCoupon | undefined
  failedMessage: string
}

// Somebody who presses plus four times asks once.
const PAUSE_MILLISECONDS = 250

// What a coupon saves depends on what is in the cart. So every change asks the
// app again, and until it answers the total is not certain.
export function useCartCoupon({
  defaultCoupon,
  lines,
  onCheckCoupon,
  failedMessage,
}: CartCouponSettings) {
  const linesKey = writeLinesKey(lines)
  const [coupon, setCoupon] = useState(defaultCoupon)
  const [countedKey, setCountedKey] = useState(linesKey)
  const [lostMessage, setLostMessage] = useState<string | null>(null)
  const isCounting = coupon != null && countedKey != linesKey

  function takeAnswer(code: string, answer: CouponAnswer) {
    if (answer.status == 'applied') {
      const { savings, description } = answer

      setCoupon(writeCoupon({ code, savings, description }))
      return
    }

    setCoupon(null)
    setLostMessage(answer.message ?? failedMessage)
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
    setCountedKey(askedKey)

    if (coupon != null) {
      takeAnswer(
        coupon.code,
        answer ?? { status: 'refused', message: failedMessage },
      )
    }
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

    // The cart may be another one by now. Then it is counted once more.
    setCountedKey(linesKey)

    return answer
  }

  return { coupon, setCoupon, isCounting, lostMessage, checkCode }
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
